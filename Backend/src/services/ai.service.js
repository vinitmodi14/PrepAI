const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job description"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("A specific, in-depth technical interview question relevant to the job role"),
        intention: z.string().describe("What the interviewer is trying to assess by asking this question"),
        answer: z.string().describe("A comprehensive answer guide: key points to cover, recommended approach, example talking points, and common pitfalls to avoid. Should be 3-5 sentences minimum.")
    })).min(10).describe("Exactly 10 technical questions covering core skills, system design, problem-solving, and domain knowledge relevant to the job"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("A behavioral or situational interview question using STAR format prompts"),
        intention: z.string().describe("What the interviewer is trying to assess by asking this question"),
        answer: z.string().describe("A comprehensive answer guide: recommended STAR structure, key themes to highlight, example scenarios to reference, and how to demonstrate relevant competencies. Should be 3-5 sentences minimum.")
    })).min(10).describe("Exactly 10 behavioral questions covering leadership, teamwork, conflict resolution, adaptability, and communication"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})

function parseAiJsonResponse(text) {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")
    return JSON.parse(cleaned)
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {


    const prompt = `You are an expert interview coach and hiring consultant. Generate a comprehensive, detailed interview preparation report for a candidate.

Candidate Details:
- Resume: ${resume}
- Self Description: ${selfDescription}

Target Job Description: ${jobDescription}

IMPORTANT INSTRUCTIONS:
1. Generate EXACTLY 10 technical questions that are highly specific to the job description and the candidate's experience level. Cover a diverse range: core concepts, system design, coding problems, debugging scenarios, and domain-specific knowledge. Each question should be something a real interviewer at this company would ask.
2. Generate EXACTLY 10 behavioral questions covering: leadership, teamwork, conflict resolution, handling failure, time management, communication, adaptability, decision-making, initiative, and growth mindset.
3. For EVERY question, provide a detailed answer guide (3-5 sentences minimum) that tells the candidate exactly what points to cover, what approach to take, example talking points, and common mistakes to avoid.
4. Identify all skill gaps honestly with accurate severity ratings.
5. Create a realistic day-wise preparation plan (7-14 days) with actionable tasks.
6. Calculate the match score accurately based on how well the candidate's profile aligns with the job requirements.
`

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(interviewReportSchema),
        }
    })

    if (!response || !response.text) {
        throw new Error("No response received from Gemini AI model.")
    }

    return parseAiJsonResponse(response.text)


}



async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    })
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" })

    const pdfBuffer = await page.pdf({
        format: "A4", margin: {
            top: "20mm",
            bottom: "20mm",
            left: "15mm",
            right: "15mm"
        }
    })

    await browser.close()

    return pdfBuffer
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumePdfSchema = z.object({
        html: z.string().describe("The HTML content of the resume which can be converted to PDF using any library like puppeteer")
    })

    const prompt = `Generate resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.
                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.
                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.
                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.
                        The resume should not be so lengthy, it should ideally be 1-2 pages long when converted to PDF. Focus on quality rather than quantity and make sure to include all the relevant information that can increase the candidate's chances of getting an interview call for the given job description.
                    `

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: zodToJsonSchema(resumePdfSchema),
        }
    })

    if (!response || !response.text) {
        throw new Error("No response received from Gemini AI model.")
    }

    const jsonContent = parseAiJsonResponse(response.text)

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html)

    return pdfBuffer

}

module.exports = { generateInterviewReport, generateResumePdf }
const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const PDFDocument = require("pdfkit")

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



const resumePdfSchema = z.object({
    fullName: z.string().describe("Candidate full name from resume/self-description, or 'Candidate Resume' if unavailable"),
    headline: z.string().describe("Target professional title aligned with the job description"),
    contact: z.object({
        email: z.string().describe("Email address if provided, otherwise empty string"),
        phone: z.string().describe("Phone number if provided, otherwise empty string"),
        location: z.string().describe("City/region if provided, otherwise empty string"),
        linkedin: z.string().describe("LinkedIn URL or handle if provided, otherwise empty string"),
        github: z.string().describe("GitHub URL or handle if provided, otherwise empty string"),
        portfolio: z.string().describe("Portfolio/website URL if provided, otherwise empty string")
    }),
    summary: z.string().describe("Concise 2-4 sentence tailored professional summary"),
    skills: z.array(z.object({
        category: z.string().describe("Skill group name, e.g. Languages, Frameworks, Databases, Tools"),
        items: z.array(z.string()).describe("List of relevant skills in this category")
    })).describe("Grouped technical and professional skills"),
    experience: z.array(z.object({
        role: z.string().describe("Job title"),
        company: z.string().describe("Company or organization name"),
        duration: z.string().describe("Employment dates or duration"),
        location: z.string().describe("Location or remote, or empty string if unavailable"),
        bullets: z.array(z.string()).describe("Impact-oriented achievement bullets tailored to the job description")
    })).describe("Work or internship experience entries; empty array if none"),
    projects: z.array(z.object({
        name: z.string().describe("Project name"),
        techStack: z.string().describe("Comma-separated technologies used, or empty string"),
        link: z.string().describe("Project URL if provided, otherwise empty string"),
        bullets: z.array(z.string()).describe("Concise bullet points highlighting implementation and impact")
    })).describe("Relevant projects; empty array if none"),
    education: z.array(z.object({
        degree: z.string().describe("Degree or program name"),
        institution: z.string().describe("School or university name"),
        year: z.string().describe("Graduation year or date range, or empty string"),
        details: z.string().describe("GPA, coursework, or honors if provided, otherwise empty string")
    })).describe("Education entries; empty array if none"),
    certifications: z.array(z.string()).describe("Relevant certifications or awards; empty array if none")
})

function buildResumePdfBuffer(resumeData) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            size: "A4",
            margins: { top: 44, bottom: 44, left: 46, right: 46 }
        })

        const chunks = []
        doc.on("data", (chunk) => chunks.push(chunk))
        doc.on("end", () => resolve(Buffer.concat(chunks)))
        doc.on("error", reject)

        const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right
        const leftX = doc.page.margins.left
        const bottomLimit = doc.page.height - doc.page.margins.bottom

        const ensureSpace = (needed = 40) => {
            if (doc.y + needed > bottomLimit) {
                doc.addPage()
            }
        }

        const drawSectionTitle = (title) => {
            ensureSpace(44)
            doc.moveDown(0.55)
            doc.font("Helvetica-Bold").fontSize(11).fillColor("#1e293b").text(title.toUpperCase(), leftX, doc.y, {
                width: pageWidth
            })
            const ruleY = doc.y + 2
            doc.moveTo(leftX, ruleY).lineTo(leftX + pageWidth, ruleY).lineWidth(0.9).strokeColor("#cbd5e1").stroke()
            doc.y = ruleY + 6
        }

        const drawBullets = (bullets) => {
            for (const bullet of bullets || []) {
                const text = String(bullet || "").trim()
                if (!text) continue
                ensureSpace(22)
                const startY = doc.y
                doc.font("Helvetica").fontSize(9.5).fillColor("#1f2937").text("•", leftX + 6, startY, {
                    width: 10
                })
                doc.text(text, leftX + 18, startY, {
                    width: pageWidth - 18,
                    lineGap: 1.5
                })
                doc.moveDown(0.15)
            }
        }

        // Header
        const name = (resumeData.fullName || "Candidate Resume").trim()
        doc.font("Helvetica-Bold").fontSize(20).fillColor("#0f172a").text(name, leftX, doc.y, {
            width: pageWidth,
            align: "center"
        })

        if (resumeData.headline?.trim()) {
            doc.moveDown(0.15)
            doc.font("Helvetica").fontSize(11).fillColor("#4338ca").text(resumeData.headline.trim(), leftX, doc.y, {
                width: pageWidth,
                align: "center"
            })
        }

        const contactParts = [
            resumeData.contact?.email,
            resumeData.contact?.phone,
            resumeData.contact?.location,
            resumeData.contact?.linkedin,
            resumeData.contact?.github,
            resumeData.contact?.portfolio
        ]
            .map((item) => (item || "").trim())
            .filter(Boolean)

        if (contactParts.length > 0) {
            doc.moveDown(0.25)
            doc.font("Helvetica").fontSize(9).fillColor("#475569").text(contactParts.join("  |  "), leftX, doc.y, {
                width: pageWidth,
                align: "center"
            })
        }

        // Summary
        if (resumeData.summary?.trim()) {
            drawSectionTitle("Professional Summary")
            doc.font("Helvetica").fontSize(9.5).fillColor("#1f2937").text(resumeData.summary.trim(), leftX, doc.y, {
                width: pageWidth,
                lineGap: 2
            })
        }

        // Skills
        const validSkills = (resumeData.skills || []).filter((s) => s?.items?.length)
        if (validSkills.length > 0) {
            drawSectionTitle("Technical Skills")
            for (const group of validSkills) {
                ensureSpace(18)
                const categoryLabel = group.category ? `${group.category}: ` : ""
                doc.font("Helvetica-Bold").fontSize(9.5).fillColor("#0f172a").text(categoryLabel, leftX, doc.y, {
                    width: pageWidth,
                    continued: Boolean(categoryLabel)
                })
                doc.font("Helvetica").fontSize(9.5).fillColor("#1f2937").text(group.items.join(", "), {
                    width: pageWidth,
                    lineGap: 1.5
                })
                doc.moveDown(0.15)
            }
        }

        // Experience
        if ((resumeData.experience || []).length > 0) {
            drawSectionTitle("Experience")
            for (const exp of resumeData.experience) {
                ensureSpace(36)
                const titleLine = [exp.role, exp.company].filter(Boolean).join(" — ")
                const metaLine = [exp.duration, exp.location].filter(Boolean).join(" | ")
                doc.font("Helvetica-Bold").fontSize(10).fillColor("#0f172a").text(titleLine, leftX, doc.y, {
                    width: pageWidth
                })
                if (metaLine) {
                    doc.font("Helvetica-Oblique").fontSize(8.8).fillColor("#64748b").text(metaLine, leftX, doc.y, {
                        width: pageWidth
                    })
                }
                doc.moveDown(0.15)
                drawBullets(exp.bullets)
                doc.moveDown(0.25)
            }
        }

        // Projects
        if ((resumeData.projects || []).length > 0) {
            drawSectionTitle("Projects")
            for (const project of resumeData.projects) {
                ensureSpace(32)
                const header = [project.name, project.techStack].filter(Boolean).join("  |  ")
                doc.font("Helvetica-Bold").fontSize(10).fillColor("#0f172a").text(header, leftX, doc.y, {
                    width: pageWidth
                })
                if (project.link?.trim()) {
                    doc.font("Helvetica").fontSize(8.5).fillColor("#4338ca").text(project.link.trim(), leftX, doc.y, {
                        width: pageWidth
                    })
                }
                doc.moveDown(0.15)
                drawBullets(project.bullets)
                doc.moveDown(0.25)
            }
        }

        // Education
        if ((resumeData.education || []).length > 0) {
            drawSectionTitle("Education")
            for (const edu of resumeData.education) {
                ensureSpace(28)
                const degreeLine = [edu.degree, edu.institution].filter(Boolean).join(" — ")
                doc.font("Helvetica-Bold").fontSize(9.8).fillColor("#0f172a").text(degreeLine, leftX, doc.y, {
                    width: pageWidth
                })
                const subLine = [edu.year, edu.details].filter(Boolean).join(" | ")
                if (subLine) {
                    doc.font("Helvetica").fontSize(9).fillColor("#475569").text(subLine, leftX, doc.y, {
                        width: pageWidth
                    })
                }
                doc.moveDown(0.25)
            }
        }

        // Certifications
        const validCerts = (resumeData.certifications || []).map((c) => String(c || "").trim()).filter(Boolean)
        if (validCerts.length > 0) {
            drawSectionTitle("Certifications & Achievements")
            drawBullets(validCerts)
        }

        doc.end()
    })
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const prompt = `You are an expert career coach and technical resume writer. Create a tailored, ATS-friendly, 1-2 page resume for the candidate based strictly on the provided candidate details and target job description.

Candidate Resume:
${resume || "Not provided"}

Candidate Self Description:
${selfDescription || "Not provided"}

Target Job Description:
${jobDescription}

INSTRUCTIONS:
1. Extract factual details (name, contact info, experience, projects, education, skills, certifications) from the candidate's resume and self description. Do NOT invent fake companies, degrees, dates, or contact info; leave missing contact fields as empty strings and missing sections as empty arrays.
2. Tailor the summary, skill ordering, and bullet points to emphasize alignment with the target job description using natural, human-written language.
3. Keep the resume concise and impactful so it fits cleanly within 1-2 pages.`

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

    const resumeData = parseAiJsonResponse(response.text)
    return buildResumePdfBuffer(resumeData)
}

module.exports = { generateInterviewReport, generateResumePdf, buildResumePdfBuffer }
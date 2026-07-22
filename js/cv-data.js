/* ============================================================
   YOUR CV LIVES HERE.
   To update your CV: edit this file, save, done.
   The CV page (cv.html) renders itself from this data.
   To refresh the downloadable PDF afterwards: open cv.html,
   press Ctrl+P → "Save as PDF" → save over Max_Mg_CV.pdf.
   ============================================================ */

window.CV_DATA = {
  name: "Max Mghvdliashvili",
  title: "Data Analyst",
  location: "Tbilisi, Georgia",
  phone: "+995 593 11 48 49",
  email: "max.mghvdliashvili@gmail.com",
  links: [
    { label: "max-mgv.github.io", url: "https://max-mgv.github.io" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/max-mg-a7365428b/" },
    { label: "GitHub", url: "https://github.com/Max-MGv" },
  ],

  profile:
    "Data analyst moving into data engineering. At TBC Bank — the largest bank in Georgia — " +
    "I work in Databricks (PySpark, SQL, AI/BI dashboards) and build internal tools with " +
    "agentic AI workflows, after several years of building and administering Power BI " +
    "reporting. I turn raw, messy data into reporting that people actually use.",

  experience: [
    {
      role: "Data Analyst",
      company: "TBC Bank",
      location: "Tbilisi",
      dates: "July 2025 — Present",
      bullets: [
        "Payments team, Knowledge Center — governing a portfolio of 40+ reports across the bank's payments domain: ownership, data quality and access.",
        "Driving the reporting migration from Power BI to Databricks AI/BI dashboards, and the platform move from Dremio to Databricks, working in PySpark and SQL.",
        "Building internal tools and applications with agentic workflows (Databricks agents) to automate reporting and routine analysis.",
      ],
    },
    {
      role: "Power BI Developer & Administrator",
      company: "Prime Compliance (PCL)",
      location: "Remote",
      // TODO(Max): confirm end date (assumed you left when TBC started)
      dates: "March 2024 — July 2025",
      bullets: [
        "Owned the Power BI environment end to end: data models, DAX measures, report design, workspace administration and access control.",
        "Built and maintained operational dashboards for payments compliance, including PSP approval-ratio tracking and chargeback reporting.",
      ],
    },
    {
      role: "Data Analyst",
      company: "Diplomat Georgia",
      location: "Tbilisi",
      dates: "October 2023 — March 2024",
      bullets: [
        "Built HR analytics reporting in Power BI — hires & separations, recruitment pipeline and monthly operational dashboards.",
      ],
    },
    {
      role: "Content Analyst",
      company: "Majorel",
      location: "Tbilisi",
      dates: "March 2023 — October 2023",
      bullets: [],
    },
  ],

  // Rendered as a single compact line — keeps the focus on data roles
  // while still showing the breadth of your background.
  earlierCareer:
    "Sous-chef (Adjara Group) · Digital marketing execution (Philip Morris International) · " +
    "Military interpreter (KVG, Hohenfels) · Event & sales coordination, freelance interpreting (2017–2023)",

  education: [
    { name: "CS50x — Computer Science", org: "Harvard University (edX)" },
    { name: "Data Science Foundations", org: "Codecademy" },
    { name: "Business Administration / Marketing", org: "Agricultural University of Georgia" },
  ],

  skills: [
    "Databricks — PySpark, SQL, AI/BI dashboards",
    "SQL (extraction, transformation)",
    "Python — pandas, data cleaning, EDA",
    "Power BI — DAX, data modelling, administration",
    "Dremio",
    "Agentic AI workflows & automation",
    "Git / GitHub",
  ],

  languages: ["English", "Georgian", "Russian"],
};

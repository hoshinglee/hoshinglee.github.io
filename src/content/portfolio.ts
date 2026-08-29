import type { PortfolioContent } from './types'

export const portfolio = {
  profile: {
    name: 'Gerard Lee',
    positioning: 'I build data, AI, and decision systems.',
    introduction:
      'Useful systems, playful experiments, and practical work across data science and engineering.',
    about: [
      'I am a data scientist working across GenAI, NLP, machine learning, data engineering, and analytics.',
      'This portfolio keeps the work easy to inspect while leaving room for experiments that are still taking shape.',
    ],
    resume: {
      label: 'Download résumé',
      href: '/gerard-lee-resume.pdf',
    },
  },
  navigation: [
    { label: 'Work', href: '#work' },
    { label: 'Build', href: '#build' },
    { label: 'Experience', href: '#experience' },
    { label: 'Playground', href: '#playground' },
    { label: 'About', href: '#about' },
    { label: 'Terminal', href: '#terminal' },
  ],
  projects: [
    {
      title: 'Chat with Gerard',
      category: 'LLM / Generative AI',
      description:
        'A retrieval-augmented experiment for asking questions about Gerard’s experience.',
      status: 'experiment',
      technologies: ['LLM', 'RAG', 'Generative AI'],
      image: '/images/llm-genai-ragapp.png',
      imageAlt: 'Interface from the Chat with Gerard retrieval-augmented experiment',
      links: [],
    },
    {
      title: 'Poor Man’s Data Lakehouse',
      category: 'Data Engineering',
      description:
        'A Docker-based data architecture project exploring a practical data lakehouse setup.',
      status: 'published',
      technologies: ['Docker', 'Data architecture'],
      image: '/images/docker-datalake.png',
      imageAlt: 'Dashboard and services from the Docker data lakehouse project',
      links: [
        {
          label: 'Read the article',
          href: 'https://medium.com/@hoshinglee.g/build-a-poor-mans-data-lakehouse-with-docker-502dd422e6fe',
        },
      ],
    },
    {
      title: 'Claims Dashboard Study',
      category: 'Data Visualisation',
      description:
        'An earlier Tableau dashboard demonstration for exploring claims data.',
      status: 'archive',
      technologies: ['Tableau', 'Analytics'],
      image: '/images/tableau-demo-2.jpeg',
      imageAlt: 'Claims dashboard visualisation built in Tableau',
      links: [
        {
          label: 'View the dashboard',
          href: 'https://public.tableau.com/app/profile/hoshing.akag/viz/Presentation_16236899103910/ClaimsDashboard',
        },
      ],
    },
  ],
  capabilities: [
    {
      title: 'AI and machine learning',
      description:
        'GenAI, NLP, and machine-learning work using both language models and traditional approaches.',
      technologies: ['Python', 'PyTorch', 'XGBoost', 'Vertex AI'],
    },
    {
      title: 'Data platforms',
      description:
        'Data warehouses, ETL pipelines, cloud data services, and practical engineering workflows.',
      technologies: ['PySpark', 'Airflow', 'Databricks', 'SQL', 'Docker'],
    },
    {
      title: 'Decision interfaces',
      description:
        'Analytics tools and dashboards that make operational signals easier to inspect.',
      technologies: ['Tableau', 'Pandas', 'NumPy'],
    },
  ],
  experience: [
    {
      role: 'Assistant Vice President, Data Scientist',
      company: 'DBS Bank',
      period: '2022 — Present',
      summary: [
        'Drive GenAI and NLP projects using language models and traditional approaches.',
        'Train and maintain XGBoost models for identifying customers with suspicious transactions.',
        'Lead development of data-analytics tools and Tableau dashboards for risk sensing.',
      ],
    },
    {
      role: 'Consultant, Analytics & Cognitive',
      company: 'Deloitte',
      period: '2021 — 2022',
      summary: [
        'Worked on IFRS 17 big-data engineering using AWS EMR and Apache Spark.',
        'Worked on enterprise data warehousing with Azure Data Factory and Synapse Analytics.',
        'Built business-development proofs of concept including graph database and anomaly-detection work.',
      ],
    },
    {
      role: 'Data Analyst',
      company: 'Cigna',
      period: '2018 — 2021',
      summary: [
        'Developed data warehouses and ETL pipelines using Microsoft SQL Server.',
        'Created and maintained Tableau dashboards for financial KPIs and product sales.',
        'Automated reporting pipelines with Python and third-party APIs.',
      ],
    },
  ],
  credentials: [
    {
      name: 'Apache Spark 3.0 Developer',
      provider: 'Databricks',
      href: 'https://credentials.databricks.com/ec326e44-f0ad-4b59-9cc4-bcbd6b2b013c',
    },
    {
      name: 'Databricks Machine Learning Professional',
      provider: 'Databricks',
      href: 'https://credentials.databricks.com/9b328097-3041-4748-84fb-596e8e216f1d',
    },
    {
      name: 'Databricks Data Engineer Associate',
      provider: 'Databricks',
      href: 'https://credentials.databricks.com/e31a3cc1-bde1-486b-9239-8842f1a5eaff',
    },
    {
      name: 'Azure Data Engineer Associate',
      provider: 'Microsoft',
      href: 'https://www.credly.com/badges/e5f390ae-bc51-47d2-b5a5-799a49b4ed86',
    },
    {
      name: 'Azure Data Scientist Associate',
      provider: 'Microsoft',
      href: 'https://learn.microsoft.com/api/credentials/share/en-gb/hoshinglee-7835/490C95BE0C11E852?sharingId=1B53F0B638F1121F',
    },
    {
      name: 'Azure AI Engineer Associate',
      provider: 'Microsoft',
      href: 'https://www.credly.com/badges/c6676b64-b4c6-4361-9da1-4465fab1b5b5',
    },
    {
      name: 'Professional Data Engineer',
      provider: 'Google Cloud',
      href: 'https://google.accredible.com/2a8201c8-2a43-4e10-a464-c52b5d1feb00',
    },
    {
      name: 'Professional Machine Learning Engineer',
      provider: 'Google Cloud',
      href: 'https://google.accredible.com/f260ea76-d155-485a-b33a-8756ecc27786',
    },
    {
      name: 'Deep Learning Specialization',
      provider: 'DeepLearning.AI',
      href: 'https://www.credly.com/badges/b9277fde-8d3f-4b05-b06e-36aa58d2b239',
    },
    {
      name: 'Professional Scrum Master I',
      provider: 'Scrum.org',
      href: 'https://www.credly.com/badges/d65042b8-29d6-47a1-b175-67cc425ee7e0',
    },
    {
      name: 'Power BI Data Analyst Associate',
      provider: 'Microsoft',
    },
  ],
  contact: [
    { label: 'Email', href: 'mailto:hoshinglee.g@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/hoshinglee' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/gerardleehs/' },
  ],
} as const satisfies PortfolioContent

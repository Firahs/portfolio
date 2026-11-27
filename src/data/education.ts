export interface Education {
  id: string;
  degree: string;
  institution: string;
  department: string;
  duration: string;
  cgpa?: string;
  status: "Ongoing" | "Completed";
  description?: string;
  coursework: string[];
  logo?: string;
  website?: string;
}

export const education: Education[] = [
  {
    id: "bsc-cse",
    degree: "B.Sc. in Computer Science and Engineering",
    institution: "Islamic University, Kushtia, Bangladesh",
    department: "Department of Computer Science and Engineering",
    duration: "2021 — Expected January 2027",
    cgpa: "3.47 / 4.00 (4th Year, 2nd Semester)",
    status: "Ongoing",
    description:
      "Core focus on computer systems, cybersecurity foundations, cryptography, network protocols, algorithm design, and security engineering.",
    coursework: [
      "Cryptography & Network Security",
      "Computer Networks",
      "Operating Systems & Linux Internals",
      "Data Structures & Algorithms",
      "Database Management Systems",
      "Software Engineering",
      "Web Technologies & Architectures",
      "System Programming",
    ],
    logo: "/images/varsity_logo.png",
    website: "https://www.iu.ac.bd/",
  },
  {
    id: "hsc",
    degree: "Higher Secondary Certificate (HSC)",
    institution: "Kazi Azimuddin College, Gazipur, Bangladesh",
    department: "Science Group",
    duration: "Completed",
    cgpa: "GPA 5.00 / 5.00",
    status: "Completed",
    coursework: [],
    logo: "/images/collage_logo_hsc.png",
    website: "https://kacgazipur.edu.bd/",
  },
  {
    id: "ssc",
    degree: "Secondary School Certificate (SSC)",
    institution: "Kurchai M.P.M High School, Mymensingh, Bangladesh",
    department: "Science Group",
    duration: "Completed",
    cgpa: "GPA 4.67 / 5.00",
    status: "Completed",
    coursework: [],
    logo: "/images/ssc_logo.png",
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
  caption: string;
  description?: string;
  date: string;
  location?: string;
  featured?: boolean;
  order_index?: number;
  orderIndex?: number;
  is_published?: number;
  isPublished?: number;
}

export const galleryCategories = [
  "All",
  "Personal",
  "University Life",
  "Events",
  "Cybersecurity Events",
  "Team & Community",
  "Travel",
] as const;

export const galleryItems: GalleryItem[] = [
  {
    id: "portrait-main",
    title: "MD. Shorif Mia — Professional Cyber Profile",
    category: "Personal",
    src: "/images/portrait.png",
    caption: "Cybersecurity Researcher & VAPT Enthusiast at Islamic University, Kushtia.",
    description: "Cybersecurity Researcher & VAPT Enthusiast at Islamic University, Kushtia.",
    date: "2024",
    location: "Kushtia, Bangladesh",
    featured: true,
    order_index: 0,
    is_published: 1,
  },
  {
    id: "gallery-iu-campus",
    title: "Islamic University Campus & CSE Dept",
    category: "University Life",
    src: "/images/portrait.png",
    caption: "Department of Computer Science and Engineering, Islamic University, Kushtia.",
    description: "Department of Computer Science and Engineering, Islamic University, Kushtia.",
    date: "2023",
    location: "IU Kushtia Campus",
    featured: false,
    order_index: 1,
    is_published: 1,
  },
  {
    id: "gallery-ctf-team",
    title: "IUCSC CTF Competitors at National Arena",
    category: "Cybersecurity Events",
    src: "/images/portrait.png",
    caption: "Representing Islamic University Cybersecurity Club in competitive collegiate CTFs.",
    description: "Representing Islamic University Cybersecurity Club in competitive collegiate CTFs.",
    date: "2026",
    location: "Dhaka, Bangladesh",
    featured: true,
    order_index: 2,
    is_published: 1,
  },
  {
    id: "gallery-workshop-mentoring",
    title: "Cybersecurity Workshop & Hands-on BootCamp",
    category: "Team & Community",
    src: "/images/portrait.png",
    caption: "Conducting hands-on training sessions on Cryptography and Steganography for undergraduate club members.",
    description: "Conducting hands-on training sessions on Cryptography and Steganography for undergraduate club members.",
    date: "2024",
    location: "IUCSC Headquarters",
    featured: false,
    order_index: 3,
    is_published: 1,
  },
  {
    id: "gallery-robofest-event",
    title: "EWU National RoboFest 2026 Onsite CTF",
    category: "Events",
    src: "/images/portrait.png",
    caption: "Secured 11th place nationally competing alongside top collegiate security teams nationwide.",
    description: "Secured 11th place nationally competing alongside top collegiate security teams nationwide.",
    date: "2026",
    location: "East West University, Dhaka",
    featured: true,
    order_index: 4,
    is_published: 1,
  },
  {
    id: "gallery-travel-tour",
    title: "Academic & Tech Expedition",
    category: "Travel",
    src: "/images/portrait.png",
    caption: "Field tour and industry visits connecting classroom theory to modern datacenter practice.",
    description: "Field tour and industry visits connecting classroom theory to modern datacenter practice.",
    date: "2024",
    location: "Bangladesh Computer Council",
    featured: false,
    order_index: 5,
    is_published: 1,
  },
  {
    id: "gallery-hi-cybercon",
    title: "HI Cyber Con Live Hackathon & Workshop Session",
    category: "Cybersecurity Events",
    src: "/images/portrait.png",
    caption: "Mentoring beginner attendees through real-time Web Exploitation and OSINT challenges.",
    description: "Mentoring beginner attendees through real-time Web Exploitation and OSINT challenges.",
    date: "2026",
    location: "Convention City, Dhaka",
    featured: false,
    order_index: 6,
    is_published: 1,
  },
  {
    id: "gallery-science-fest",
    title: "IU Engineering & Tech Carnival Infrastructure",
    category: "University Life",
    src: "/images/portrait.png",
    caption: "Overseeing venue networking and lab infrastructure for over 200 visiting collegiate students.",
    description: "Overseeing venue networking and lab infrastructure for over 200 visiting collegiate students.",
    date: "2023",
    location: "IU Auditorium",
    featured: false,
    order_index: 7,
    is_published: 1,
  },
  {
    id: "gallery-travel-sylhet",
    title: "Team Retreat & Natural Landmark Tour",
    category: "Travel",
    src: "/images/portrait.png",
    caption: "Annual CSE department retreat exploring environmental conservation and regional landmarks.",
    description: "Annual CSE department retreat exploring environmental conservation and regional landmarks.",
    date: "2025",
    location: "Sylhet, Bangladesh",
    featured: false,
    order_index: 8,
    is_published: 1,
  },
];

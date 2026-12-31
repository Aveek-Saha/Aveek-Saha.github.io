export const site = {
  name: 'Aveek Saha',
  role: 'Software engineer at Akamai, building platforms with Kubernetes, enhanced by AI',
  email: 'aveek.s98@gmail.com',
  locations: ['Boston, Massachusetts, USA', 'Bangalore, Karnataka, India'],
  about: {
    lead: "I work on platforms that allow engineers to deploy and manage their applications at scale.",
    detail: "I’m interested in distributed systems and the role AI agents can play in building and managing them. In my spare time I paint, play football and hike.",
  },
  github: 'https://github.com/Aveek-Saha',
  artwork: 'https://www.behance.net/aveeks/',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aveek-saha' },
    { label: 'Blog', href: 'https://home.aveek.io/blog/' },
  ],
  experience: [
    {
      place: 'Akamai Technologies, Cambridge',
      roles: [
        {
          title: 'Software Engineer II',
          period: 'Sep 2024–present',
          detail: 'I build CLI tools, APIs and Go operators for our internal Kubernetes platform. I also work on AI agents that help teams manage their clusters.',
        },
        {
          title: 'Software Engineer (co-op)',
          period: 'Jul–Dec 2023',
          detail: 'I built tooling to restore Kubernetes clusters from etcd backups and prototyped secret rotation with external stores.',
        },
      ],
    },
    {
      place: 'Hewlett Packard Enterprise',
      roles: [
        {
          title: 'Cloud Developer',
          period: 'Jan 2020–Jul 2022',
          detail: 'Automated the setup of networks, storage and servers. Started as an R&D intern and joined the team as a cloud developer.',
        },
      ],
    },
  ],
  education: [
    {
      place: 'Northeastern University, Boston',
      period: '2022–2024',
      detail: 'MS in Computer Science.',
    },
    {
      place: 'PES University, Bangalore',
      period: '2016–2020',
      detail: 'B.Tech in Computer Science.',
    },
  ],
};

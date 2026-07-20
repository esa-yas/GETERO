export const customers = [
  {
    id: "cus_01",
    name: "Elena Marquez",
    company: "Harbor Logistics",
    email: "elena@harbor.log",
    status: "active" as const,
    mrr: 12800,
    owner: "Sam Okonkwo",
    lastContactAt: "2026-07-18",
  },
  {
    id: "cus_02",
    name: "Jonah Reed",
    company: "Brightline Health",
    email: "jreed@brightline.health",
    status: "active" as const,
    mrr: 9400,
    owner: "Priya Shah",
    lastContactAt: "2026-07-20",
  },
  {
    id: "cus_03",
    name: "Maya Chen",
    company: "Northwind Labs",
    email: "maya@northwind.io",
    status: "prospect" as const,
    mrr: 0,
    owner: "Sam Okonkwo",
    lastContactAt: "2026-07-15",
  },
  {
    id: "cus_04",
    name: "Omar Farouk",
    company: "Atlas Fabrication",
    email: "omar@atlasfab.com",
    status: "churned" as const,
    mrr: 0,
    owner: "Leah Kim",
    lastContactAt: "2026-05-02",
  },
  {
    id: "cus_05",
    name: "Sofia Bergman",
    company: "Polaris Retail",
    email: "sofia@polaris.retail",
    status: "active" as const,
    mrr: 21200,
    owner: "Priya Shah",
    lastContactAt: "2026-07-21",
  },
];

export const leads = [
  { id: "lead_1", name: "Chris Dalton", company: "Vertex Energy", value: 48000, stage: "new" as const, owner: "Sam Okonkwo", source: "Inbound" },
  { id: "lead_2", name: "Nina Alvarez", company: "Cascade Bank", value: 120000, stage: "qualified" as const, owner: "Priya Shah", source: "Partner" },
  { id: "lead_3", name: "Tom Hughes", company: "Kinetic Media", value: 36000, stage: "proposal" as const, owner: "Leah Kim", source: "Event" },
  { id: "lead_4", name: "Aisha Rahman", company: "Cedar Schools", value: 78000, stage: "negotiation" as const, owner: "Sam Okonkwo", source: "Outbound" },
  { id: "lead_5", name: "Ben Ortiz", company: "Lumen Robotics", value: 95000, stage: "qualified" as const, owner: "Priya Shah", source: "Referral" },
  { id: "lead_6", name: "Grace Park", company: "Summit Foods", value: 54000, stage: "new" as const, owner: "Leah Kim", source: "Inbound" },
];

export const pipelineDeals = [
  { id: "deal_1", title: "ERP rollout", company: "Harbor Logistics", value: 186000, stage: "negotiation" as const, probability: 70, owner: "Sam Okonkwo" },
  { id: "deal_2", title: "LMS enterprise", company: "Cedar Schools", value: 92000, stage: "proposal" as const, probability: 55, owner: "Priya Shah" },
  { id: "deal_3", title: "CRM expansion", company: "Polaris Retail", value: 64000, stage: "qualified" as const, probability: 40, owner: "Leah Kim" },
  { id: "deal_4", title: "AI pilot", company: "Northwind Labs", value: 45000, stage: "discovery" as const, probability: 25, owner: "Sam Okonkwo" },
  { id: "deal_5", title: "HR suite", company: "Brightline Health", value: 110000, stage: "negotiation" as const, probability: 65, owner: "Priya Shah" },
  { id: "deal_6", title: "Analytics pack", company: "Vertex Energy", value: 38000, stage: "closed" as const, probability: 100, owner: "Leah Kim" },
];

export const employees = [
  { id: "emp_1", name: "Ava Thompson", title: "Head of People", department: "People", email: "ava@getero.local", status: "active" as const, startDate: "2022-03-14" },
  { id: "emp_2", name: "Marcus Li", title: "Senior Engineer", department: "Engineering", email: "marcus@getero.local", status: "active" as const, startDate: "2023-01-09" },
  { id: "emp_3", name: "Helena Ruiz", title: "Sales Manager", department: "Revenue", email: "helena@getero.local", status: "on_leave" as const, startDate: "2021-08-22" },
  { id: "emp_4", name: "Daniel Cho", title: "Product Designer", department: "Design", email: "daniel@getero.local", status: "active" as const, startDate: "2024-02-01" },
  { id: "emp_5", name: "Fatima Noor", title: "Finance Lead", department: "Finance", email: "fatima@getero.local", status: "active" as const, startDate: "2020-11-16" },
];

export const leaveRequests = [
  { id: "lv_1", employee: "Helena Ruiz", type: "vacation" as const, startDate: "2026-07-20", endDate: "2026-07-31", status: "approved" as const, days: 10 },
  { id: "lv_2", employee: "Marcus Li", type: "personal" as const, startDate: "2026-08-04", endDate: "2026-08-05", status: "pending" as const, days: 2 },
  { id: "lv_3", employee: "Daniel Cho", type: "sick" as const, startDate: "2026-07-18", endDate: "2026-07-19", status: "approved" as const, days: 2 },
  { id: "lv_4", employee: "Ava Thompson", type: "parental" as const, startDate: "2026-09-01", endDate: "2026-11-30", status: "pending" as const, days: 64 },
];

export const reviews = [
  { id: "rev_1", employee: "Marcus Li", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.6, status: "complete" as const },
  { id: "rev_2", employee: "Daniel Cho", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.2, status: "calibrated" as const },
  { id: "rev_3", employee: "Helena Ruiz", reviewer: "Fatima Noor", cycle: "H1 2026", rating: 4.8, status: "submitted" as const },
  { id: "rev_4", employee: "Fatima Noor", reviewer: "Ava Thompson", cycle: "H1 2026", rating: 4.5, status: "draft" as const },
];

export const projects = [
  { id: "prj_1", name: "Customer 360 rollout", status: "active" as const, progress: 68, owner: "Priya Shah", dueDate: "2026-09-15", members: 8 },
  { id: "prj_2", name: "HRIS migration", status: "at_risk" as const, progress: 42, owner: "Ava Thompson", dueDate: "2026-08-30", members: 5 },
  { id: "prj_3", name: "Learning paths v2", status: "planning" as const, progress: 18, owner: "Daniel Cho", dueDate: "2026-10-12", members: 4 },
  { id: "prj_4", name: "Revenue analytics", status: "active" as const, progress: 81, owner: "Fatima Noor", dueDate: "2026-08-08", members: 6 },
  { id: "prj_5", name: "Mobile field app", status: "completed" as const, progress: 100, owner: "Marcus Li", dueDate: "2026-06-01", members: 7 },
];

export const courses = [
  { id: "crs_1", title: "Enterprise CRM mastery", category: "Revenue", durationHours: 6, enrolled: 214, completionRate: 72, level: "intermediate" as const },
  { id: "crs_2", title: "Manager coaching essentials", category: "People", durationHours: 4, enrolled: 98, completionRate: 81, level: "beginner" as const },
  { id: "crs_3", title: "Project delivery systems", category: "Operations", durationHours: 8, enrolled: 156, completionRate: 64, level: "advanced" as const },
  { id: "crs_4", title: "AI literacy for operators", category: "AI", durationHours: 3, enrolled: 320, completionRate: 88, level: "beginner" as const },
];

export const revenueSeries = [
  { month: "Jan", revenue: 420, pipeline: 610 },
  { month: "Feb", revenue: 455, pipeline: 640 },
  { month: "Mar", revenue: 490, pipeline: 700 },
  { month: "Apr", revenue: 510, pipeline: 720 },
  { month: "May", revenue: 548, pipeline: 760 },
  { month: "Jun", revenue: 590, pipeline: 810 },
  { month: "Jul", revenue: 620, pipeline: 860 },
];

export const headcountSeries = [
  { month: "Jan", hires: 4, attrition: 1 },
  { month: "Feb", hires: 3, attrition: 2 },
  { month: "Mar", hires: 6, attrition: 1 },
  { month: "Apr", hires: 2, attrition: 1 },
  { month: "May", hires: 5, attrition: 3 },
  { month: "Jun", hires: 4, attrition: 1 },
  { month: "Jul", hires: 7, attrition: 2 },
];

export const moduleUsage = [
  { name: "CRM", value: 34 },
  { name: "Projects", value: 22 },
  { name: "HR", value: 18 },
  { name: "Education", value: 14 },
  { name: "AI", value: 12 },
];

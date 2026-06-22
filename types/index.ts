export type Role = 'admin' | 'student' | 'recruiter'
export type DriveStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
export type ApplicationStatus = 'applied' | 'shortlisted' | 'interview' | 'selected' | 'rejected'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: Role
  created_at: string
}

export interface Student {
  id: string
  user_id: string
  roll_number: string
  department: string
  batch: number
  cgpa: number | null
  resume_url: string | null
  skills: string[] | null
  phone: string | null
  is_placed: boolean
  created_at: string
  updated_at: string
  profiles?: Profile
}

export interface Company {
  id: string
  name: string
  industry: string | null
  website: string | null
  description: string | null
  logo_url: string | null
  created_by: string | null
  created_at: string
}

export interface Drive {
  id: string
  company_id: string
  title: string
  description: string | null
  role: string
  package_lpa: number | null
  eligibility_cgpa: number | null
  eligible_departments: string[] | null
  drive_date: string | null
  last_date_to_apply: string | null
  status: DriveStatus
  slots: number | null
  created_by: string | null
  created_at: string
  updated_at: string
  companies?: Company
}

export interface Application {
  id: string
  drive_id: string
  student_id: string
  status: ApplicationStatus
  applied_at: string
  updated_at: string
  notes: string | null
  drives?: Drive
  students?: Student
}

export interface DashboardStats {
  totalStudents: number
  placedStudents: number
  totalCompanies: number
  activedrives: number
  totalApplications: number
  placementRate: number
}

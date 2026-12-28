import type { AcademicDataSource } from './types'

// No academic records have been supplied for this milestone.
export const mockAcademicData: AcademicDataSource = {
  async getTimetable() {
    return null
  },
  async getUpcomingDeadlines() {
    return []
  },
  async getDeadline() {
    return null
  },
}

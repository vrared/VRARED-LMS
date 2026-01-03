// Import all schema types
import message from './message'
import studentAchievement from './studentAchievement'
import userActivity from './userActivity'
import enrollment from './enrollment'
import certificate from './certificate'
import pointTransaction from './pointTransaction'
import studentStreak from './studentStreak'
import exam from './exam'
import question from './question'
import lmsStudent from './lmsStudent'

// Export schema types for Sanity Studio
export const schemaTypes = [
    message,
    studentAchievement,
    userActivity,
    enrollment,
    certificate,
    pointTransaction,
    studentStreak,
    exam,
    question,
    lmsStudent
]

export default schemaTypes

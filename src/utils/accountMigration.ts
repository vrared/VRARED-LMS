/**
 * LMS Student to VRARED Member Migration System
 * 
 * This handles the conversion of an LMS-only student account to a full VRARED member account
 * when they complete a qualifying course (e.g., "Become a Real Estate Agent")
 */

import { client, writeClient } from '../sanityClient';

export interface MigrationResult {
    success: boolean;
    newMemberId?: string;
    message: string;
    errors?: string[];
}

/**
 * Migrate LMS Student to VRARED Member
 * 
 * Process:
 * 1. Create new member document with student's data
 * 2. Update all enrollments to point to new member (preserves LMS history)
 * 3. Mark lmsStudent as "converted" (soft delete - keeps records)
 * 4. Return new member credentials
 */
export async function migrateStudentToMember(
    lmsStudentId: string,
    membershipData: {
        businessName?: string;
        licenseNumber?: string;
        officeAddress?: string;
        membershipType: 'agent' | 'broker';
        newPassword: string;
    }
): Promise<MigrationResult> {
    try {
        // 1. Fetch the LMS student
        const student = await client.fetch(
            `*[_type == "lmsStudent" && _id == $studentId][0]{
                _id,
                email,
                fullName,
                phone,
                profilePhoto,
                dateOfBirth,
                gender,
                location,
                hasCompletedQualifyingCourse,
                eligibleForMembership
            }`,
            { studentId: lmsStudentId }
        );

        if (!student) {
            return { success: false, message: 'LMS student not found' };
        }

        if (!student.eligibleForMembership) {
            return {
                success: false,
                message: 'Student has not completed a qualifying course for membership'
            };
        }

        // 2. Create new member document
        const newMember = await writeClient.create({
            _type: 'member',
            name: membershipData.businessName || student.fullName,
            email: student.email,
            phone: student.phone,
            personalInfo: {
                fullName: student.fullName,
                dateOfBirth: student.dateOfBirth,
                gender: student.gender
            },
            officeAddress: membershipData.officeAddress,
            licenseNumber: membershipData.licenseNumber,
            membershipType: membershipData.membershipType,
            membershipStatus: 'pending', // Will need admin approval
            joinedDate: new Date().toISOString(),
            // Copy profile photo if exists
            ...(student.profilePhoto && { logo: student.profilePhoto }),
            // Metadata
            notes: `Converted from LMS student (${lmsStudentId}) after completing qualifying course`
        });

        // 3. Create MLS credentials for the new member
        await writeClient.create({
            _type: 'mlsCredentials',
            member: {
                _type: 'reference',
                _ref: newMember._id
            },
            username: student.email,
            passwordHash: membershipData.newPassword, // Should be hashed before passing
            isActive: true,
            createdAt: new Date().toISOString()
        });

        // 4. Update ALL enrollments to reference the new member instead of lmsStudent
        const enrollments = await client.fetch(
            `*[_type == "enrollment" && student._ref == $studentId]`,
            { studentId: lmsStudentId }
        );

        for (const enrollment of enrollments) {
            await writeClient
                .patch(enrollment._id)
                .set({
                    student: {
                        _type: 'reference',
                        _ref: newMember._id
                    }
                })
                .commit();
        }

        // 5. Mark the lmsStudent as converted (soft delete - keeps for records)
        await writeClient
            .patch(lmsStudentId)
            .set({
                accountStatus: 'converted',
                convertedToMember: {
                    _type: 'reference',
                    _ref: newMember._id
                },
                conversionDate: new Date().toISOString()
            })
            .commit();

        return {
            success: true,
            newMemberId: newMember._id,
            message: `Successfully migrated ${student.fullName} to VRARED membership. ${enrollments.length} course enrollments transferred.`
        };

    } catch (error: any) {
        console.error('Migration error:', error);
        return {
            success: false,
            message: 'Failed to migrate student to member',
            errors: [error.message]
        };
    }
}

/**
 * Check if student is eligible for membership
 */
export async function checkMembershipEligibility(lmsStudentId: string) {
    const student = await client.fetch(
        `*[_type == "lmsStudent" && _id == $studentId][0]{
            _id,
            fullName,
            email,
            eligibleForMembership,
            hasCompletedQualifyingCourse,
            qualifyingCourses[]->{
                title,
                membershipType,
                certificate {
                    certificateName
                }
            }
        }`,
        { studentId: lmsStudentId }
    );

    return student;
}

/**
 * Mark student as eligible for membership after completing qualifying course
 */
export async function markStudentEligibleForMembership(
    lmsStudentId: string,
    qualifyingCourseId: string
) {
    await writeClient
        .patch(lmsStudentId)
        .set({
            hasCompletedQualifyingCourse: true,
            eligibleForMembership: true,
            qualifyingCourses: [
                {
                    _type: 'reference',
                    _ref: qualifyingCourseId,
                    _key: qualifyingCourseId
                }
            ]
        })
        .commit();
}

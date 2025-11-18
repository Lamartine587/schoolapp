const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  // Create assignment notification
  static async createAssignmentNotification(assignment, students) {
    try {
      const studentIds = students.map(student => student._id);
      
      await Notification.createBulkNotifications(studentIds, {
        title: 'New Assignment',
        message: `New assignment: ${assignment.title}. Due: ${new Date(assignment.dueDate).toLocaleDateString()}`,
        type: 'assignment',
        priority: 'high',
        category: 'academic',
        relatedEntity: {
          entityType: 'assignment',
          entityId: assignment._id
        },
        actionUrl: `/assignments/${assignment._id}`,
        metadata: {
          assignmentId: assignment._id,
          dueDate: assignment.dueDate,
          subject: assignment.subject
        }
      });
      
      console.log(`Assignment notifications sent to ${studentIds.length} students`);
    } catch (error) {
      console.error('Error creating assignment notifications:', error);
    }
  }

  // Create quiz notification
  static async createQuizNotification(quiz, students) {
    try {
      const studentIds = students.map(student => student._id);
      
      await Notification.createBulkNotifications(studentIds, {
        title: 'New Quiz Available',
        message: `New quiz available: ${quiz.title}. Time limit: ${quiz.timeLimit} minutes`,
        type: 'quiz',
        priority: 'medium',
        category: 'academic',
        relatedEntity: {
          entityType: 'quiz',
          entityId: quiz._id
        },
        actionUrl: `/quizzes/${quiz._id}`,
        metadata: {
          quizId: quiz._id,
          timeLimit: quiz.timeLimit,
          subject: quiz.subject
        }
      });
    } catch (error) {
      console.error('Error creating quiz notifications:', error);
    }
  }

  // Create grade notification
  static async createGradeNotification(studentId, assignment, grade) {
    try {
      await Notification.createNotification({
        user: studentId,
        title: 'Assignment Graded',
        message: `Your assignment "${assignment.title}" has been graded. Score: ${grade}/${assignment.maxPoints}`,
        type: 'grade',
        priority: 'medium',
        category: 'academic',
        relatedEntity: {
          entityType: 'assignment',
          entityId: assignment._id
        },
        actionUrl: `/assignments/${assignment._id}`,
        metadata: {
          assignmentId: assignment._id,
          score: grade,
          maxPoints: assignment.maxPoints
        }
      });
    } catch (error) {
      console.error('Error creating grade notification:', error);
    }
  }

  // Create parent notification
  static async createParentNotification(parentId, student, message, type = 'parent_alert') {
    try {
      await Notification.createNotification({
        user: parentId,
        title: `Update for ${student.name}`,
        message,
        type,
        priority: 'medium',
        category: 'parental',
        relatedEntity: {
          entityType: 'user',
          entityId: student._id
        },
        actionUrl: `/parent/children/${student._id}/progress`,
        metadata: {
          studentId: student._id,
          studentName: student.name
        }
      });
    } catch (error) {
      console.error('Error creating parent notification:', error);
    }
  }

  // Create low performance alert
  static async createPerformanceAlert(studentId, subject, score) {
    try {
      await Notification.createNotification({
        user: studentId,
        title: 'Performance Alert',
        message: `Your performance in ${subject} needs improvement. Current average: ${score}%`,
        type: 'progress',
        priority: 'high',
        category: 'academic',
        metadata: {
          subject,
          score,
          alertType: 'low_performance'
        }
      });

      // Also notify parents if linked
      const ParentStudent = require('../models/ParentStudent');
      const parentRelations = await ParentStudent.find({
        student: studentId,
        verificationStatus: 'verified',
        canReceiveNotifications: true
      }).populate('student', 'name');

      for (const relation of parentRelations) {
        await this.createParentNotification(
          relation.parent,
          relation.student,
          `Performance alert: ${relation.student.name} is struggling with ${subject}. Current average: ${score}%`,
          'progress'
        );
      }
    } catch (error) {
      console.error('Error creating performance alert:', error);
    }
  }

  // Create attendance alert
  static async createAttendanceAlert(studentId, attendanceRate) {
    try {
      if (attendanceRate < 80) {
        await Notification.createNotification({
          user: studentId,
          title: 'Attendance Alert',
          message: `Your attendance rate is ${attendanceRate}%. Please maintain regular attendance.`,
          type: 'attendance',
          priority: 'medium',
          category: 'behavioral',
          metadata: {
            attendanceRate,
            alertType: 'low_attendance'
          }
        });

        // Notify parents
        const ParentStudent = require('../models/ParentStudent');
        const parentRelations = await ParentStudent.find({
          student: studentId,
          verificationStatus: 'verified',
          canReceiveNotifications: true
        }).populate('student', 'name');

        for (const relation of parentRelations) {
          await this.createParentNotification(
            relation.parent,
            relation.student,
            `Attendance alert: ${relation.student.name}'s attendance rate is ${attendanceRate}%`,
            'attendance'
          );
        }
      }
    } catch (error) {
      console.error('Error creating attendance alert:', error);
    }
  }

  // Create system announcement
  static async createSystemAnnouncement(title, message, userGroups = []) {
    try {
      let users;
      
      if (userGroups.length > 0) {
        // Filter users based on groups (students, teachers, parents, specific grades, etc.)
        const query = { role: { $in: userGroups } };
        users = await User.find(query).select('_id');
      } else {
        // Send to all users
        users = await User.find().select('_id');
      }

      const userIds = users.map(user => user._id);
      
      await Notification.createBulkNotifications(userIds, {
        title,
        message,
        type: 'announcement',
        priority: 'medium',
        category: 'system',
        metadata: {
          announcementType: 'system',
          targetGroups: userGroups
        }
      });

      console.log(`System announcement sent to ${userIds.length} users`);
    } catch (error) {
      console.error('Error creating system announcement:', error);
    }
  }
}

module.exports = NotificationService;
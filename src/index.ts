#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { CanvasClient } from './canvas-client.js';
import { CanvasConfig, CanvasConfigSchema } from './types.js';

const server = new Server(
  {
    name: 'canvas-mcp-tool',
    version: '1.0.0',
    description: 'Canvas LMS MCP tool for course instructors and developers',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

let canvasClient: CanvasClient | null = null;

function getCanvasClient(): CanvasClient {
  if (!canvasClient) {
    throw new Error('Canvas client not configured. Please configure Canvas connection first.');
  }
  return canvasClient;
}

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'canvas_configure',
        description: 'Configure Canvas LMS connection with base URL and access token',
        inputSchema: {
          type: 'object',
          properties: {
            baseUrl: {
              type: 'string',
              description: 'Canvas instance base URL (e.g., https://your-institution.instructure.com)',
            },
            accessToken: {
              type: 'string',
              description: 'Canvas API access token',
            },
            accountId: {
              type: 'string',
              description: 'Account ID (optional)',
            },
          },
          required: ['baseUrl', 'accessToken'],
        },
      },
      {
        name: 'canvas_get_courses',
        description: 'Get list of courses for the authenticated user',
        inputSchema: {
          type: 'object',
          properties: {
            enrollmentType: {
              type: 'string',
              description: 'Filter by enrollment type (teacher, student, ta, observer, designer)',
              enum: ['teacher', 'student', 'ta', 'observer', 'designer'],
            },
          },
        },
      },
      {
        name: 'canvas_get_course',
        description: 'Get details of a specific course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_get_assignments',
        description: 'Get assignments for a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_get_assignment',
        description: 'Get details of a specific assignment',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
          },
          required: ['courseId', 'assignmentId'],
        },
      },
      {
        name: 'canvas_create_assignment',
        description: 'Create a new assignment in a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            name: {
              type: 'string',
              description: 'Assignment name',
            },
            description: {
              type: 'string',
              description: 'Assignment description (HTML allowed)',
            },
            points_possible: {
              type: 'number',
              description: 'Points possible for the assignment',
            },
            due_at: {
              type: 'string',
              description: 'Due date (ISO 8601 format)',
            },
            submission_types: {
              type: 'array',
              items: { type: 'string' },
              description: 'Allowed submission types (online_text_entry, online_upload, etc.)',
            },
          },
          required: ['courseId', 'name'],
        },
      },
      {
        name: 'canvas_update_assignment',
        description: 'Update an existing assignment',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
            name: {
              type: 'string',
              description: 'Assignment name',
            },
            description: {
              type: 'string',
              description: 'Assignment description (HTML allowed)',
            },
            points_possible: {
              type: 'number',
              description: 'Points possible for the assignment',
            },
            due_at: {
              type: 'string',
              description: 'Due date (ISO 8601 format)',
            },
          },
          required: ['courseId', 'assignmentId'],
        },
      },
      {
        name: 'canvas_get_enrollments',
        description: 'Get enrollments for a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            enrollmentType: {
              type: 'string',
              description: 'Filter by enrollment type (StudentEnrollment, TeacherEnrollment, etc.)',
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_get_course_users',
        description: 'Get users enrolled in a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            enrollmentType: {
              type: 'string',
              description: 'Filter by enrollment type (teacher, student, ta, observer, designer)',
              enum: ['teacher', 'student', 'ta', 'observer', 'designer'],
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_get_submissions',
        description: 'Get submissions for an assignment',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
          },
          required: ['courseId', 'assignmentId'],
        },
      },
      {
        name: 'canvas_grade_submission',
        description: 'Grade a student submission',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
            userId: {
              type: 'string',
              description: 'Student user ID',
            },
            grade: {
              type: ['string', 'number'],
              description: 'Grade to assign (number or letter grade)',
            },
          },
          required: ['courseId', 'assignmentId', 'userId', 'grade'],
        },
      },
      {
        name: 'canvas_search_users',
        description: 'Search for users across the Canvas instance',
        inputSchema: {
          type: 'object',
          properties: {
            searchTerm: {
              type: 'string',
              description: 'Search term (name, email, etc.)',
            },
          },
          required: ['searchTerm'],
        },
      },
      {
        name: 'canvas_get_user_profile',
        description: 'Get user profile information',
        inputSchema: {
          type: 'object',
          properties: {
            userId: {
              type: 'string',
              description: 'User ID',
            },
          },
          required: ['userId'],
        },
      },
      {
        name: 'canvas_get_announcements',
        description: 'Get announcements across multiple contexts or for specific courses',
        inputSchema: {
          type: 'object',
          properties: {
            contextCodes: {
              type: 'array',
              items: { type: 'string' },
              description: 'Context codes to filter by (e.g., ["course_12345", "course_67890"])',
            },
            startDate: {
              type: 'string',
              description: 'Start date for filtering (ISO 8601 format)',
            },
            endDate: {
              type: 'string',
              description: 'End date for filtering (ISO 8601 format)',
            },
          },
        },
      },
      {
        name: 'canvas_get_course_announcements',
        description: 'Get announcements for a specific course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_create_announcement',
        description: 'Create a new announcement in a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            title: {
              type: 'string',
              description: 'Announcement title',
            },
            message: {
              type: 'string',
              description: 'Announcement message (HTML allowed)',
            },
            delayed_post_at: {
              type: 'string',
              description: 'Schedule announcement to be posted at this time (ISO 8601 format)',
            },
            lock_at: {
              type: 'string',
              description: 'Lock announcement at this time (ISO 8601 format)',
            },
            require_initial_post: {
              type: 'boolean',
              description: 'Require students to post before seeing other replies',
            },
            published: {
              type: 'boolean',
              description: 'Whether to publish immediately (default: true)',
            },
          },
          required: ['courseId', 'title', 'message'],
        },
      },
      {
        name: 'canvas_update_announcement',
        description: 'Update an existing announcement',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            announcementId: {
              type: 'string',
              description: 'Announcement ID',
            },
            title: {
              type: 'string',
              description: 'Announcement title',
            },
            message: {
              type: 'string',
              description: 'Announcement message (HTML allowed)',
            },
            delayed_post_at: {
              type: 'string',
              description: 'Schedule announcement to be posted at this time (ISO 8601 format)',
            },
            lock_at: {
              type: 'string',
              description: 'Lock announcement at this time (ISO 8601 format)',
            },
            require_initial_post: {
              type: 'boolean',
              description: 'Require students to post before seeing other replies',
            },
            published: {
              type: 'boolean',
              description: 'Whether the announcement is published',
            },
          },
          required: ['courseId', 'announcementId'],
        },
      },
      {
        name: 'canvas_delete_announcement',
        description: 'Delete an announcement from a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            announcementId: {
              type: 'string',
              description: 'Announcement ID',
            },
          },
          required: ['courseId', 'announcementId'],
        },
      },
      {
        name: 'canvas_schedule_announcement',
        description: 'Schedule an announcement to be posted at a future time',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            title: {
              type: 'string',
              description: 'Announcement title',
            },
            message: {
              type: 'string',
              description: 'Announcement message (HTML allowed)',
            },
            delayed_post_at: {
              type: 'string',
              description: 'Time to post the announcement (ISO 8601 format)',
            },
            lock_at: {
              type: 'string',
              description: 'Time to lock the announcement (ISO 8601 format)',
            },
          },
          required: ['courseId', 'title', 'message', 'delayed_post_at'],
        },
      },
      {
        name: 'canvas_get_course_rubrics',
        description: 'Get all rubrics for a course',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
          },
          required: ['courseId'],
        },
      },
      {
        name: 'canvas_get_rubric',
        description: 'Get details of a specific rubric',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            rubricId: {
              type: 'string',
              description: 'Rubric ID',
            },
            includeAssessments: {
              type: 'string',
              description: 'Include assessments (assessments, graded_assessments, peer_assessments)',
              enum: ['assessments', 'graded_assessments', 'peer_assessments'],
            },
          },
          required: ['courseId', 'rubricId'],
        },
      },
      {
        name: 'canvas_get_account_rubrics',
        description: 'Get all rubrics for an account',
        inputSchema: {
          type: 'object',
          properties: {
            accountId: {
              type: 'string',
              description: 'Account ID',
            },
          },
          required: ['accountId'],
        },
      },
      {
        name: 'canvas_get_submission_rubric_assessment',
        description: 'Get rubric assessment for a specific submission',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
            userId: {
              type: 'string',
              description: 'User ID',
            },
          },
          required: ['courseId', 'assignmentId', 'userId'],
        },
      },
      {
        name: 'canvas_grade_with_rubric',
        description: 'Grade a submission using a rubric',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            assignmentId: {
              type: 'string',
              description: 'Assignment ID',
            },
            userId: {
              type: 'string',
              description: 'User ID',
            },
            grade: {
              type: ['string', 'number'],
              description: 'Overall grade',
            },
            rubricAssessment: {
              type: 'object',
              description: 'Rubric assessment with criterion scores and comments',
              additionalProperties: {
                type: 'object',
                properties: {
                  points: {
                    type: 'number',
                    description: 'Points awarded for this criterion',
                  },
                  comments: {
                    type: 'string',
                    description: 'Comments for this criterion',
                  },
                },
                required: ['points'],
              },
            },
          },
          required: ['courseId', 'assignmentId', 'userId', 'grade', 'rubricAssessment'],
        },
      },
      {
        name: 'canvas_get_discussion_entries',
        description: 'Get all entries (posts) from a discussion topic',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            topicId: {
              type: 'string',
              description: 'Discussion topic ID',
            },
          },
          required: ['courseId', 'topicId'],
        },
      },
      {
        name: 'canvas_get_discussion_replies',
        description: 'Get replies to a specific discussion entry',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            topicId: {
              type: 'string',
              description: 'Discussion topic ID',
            },
            entryId: {
              type: 'string',
              description: 'Discussion entry ID',
            },
          },
          required: ['courseId', 'topicId', 'entryId'],
        },
      },
      {
        name: 'canvas_post_discussion_entry',
        description: 'Post a new entry to a discussion topic',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            topicId: {
              type: 'string',
              description: 'Discussion topic ID',
            },
            message: {
              type: 'string',
              description: 'Message content (HTML allowed)',
            },
          },
          required: ['courseId', 'topicId', 'message'],
        },
      },
      {
        name: 'canvas_post_discussion_reply',
        description: 'Reply to a specific discussion entry',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            topicId: {
              type: 'string',
              description: 'Discussion topic ID',
            },
            entryId: {
              type: 'string',
              description: 'Discussion entry ID to reply to',
            },
            message: {
              type: 'string',
              description: 'Reply message content (HTML allowed)',
            },
          },
          required: ['courseId', 'topicId', 'entryId', 'message'],
        },
      },
      {
        name: 'canvas_review_posts_and_create_drafts',
        description: 'Review all student posts in a discussion and create draft responses',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            topicId: {
              type: 'string',
              description: 'Discussion topic ID',
            },
            reviewPrompt: {
              type: 'string',
              description: 'Optional custom review prompt/context for generating responses',
            },
          },
          required: ['courseId', 'topicId'],
        },
      },
      {
        name: 'canvas_save_draft_response',
        description: 'Save a draft response for later publication',
        inputSchema: {
          type: 'object',
          properties: {
            topicId: {
              type: 'number',
              description: 'Discussion topic ID',
            },
            entryId: {
              type: 'number',
              description: 'Entry ID to reply to (optional for new entries)',
            },
            message: {
              type: 'string',
              description: 'Draft message content',
            },
          },
          required: ['topicId', 'message'],
        },
      },
      {
        name: 'canvas_publish_draft_response',
        description: 'Publish a saved draft response to Canvas',
        inputSchema: {
          type: 'object',
          properties: {
            courseId: {
              type: 'string',
              description: 'Course ID',
            },
            draftId: {
              type: 'string',
              description: 'Draft ID to publish',
            },
          },
          required: ['courseId', 'draftId'],
        },
      },
      {
        name: 'canvas_get_draft_responses',
        description: 'Get all saved draft responses',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params;

    switch (name) {
      case 'canvas_configure': {
        const config = CanvasConfigSchema.parse(args);
        canvasClient = new CanvasClient(config);

        try {
          await canvasClient.getCourses();
          return {
            content: [
              {
                type: 'text',
                text: `Successfully connected to Canvas at ${config.baseUrl}`,
              },
            ],
          };
        } catch (error) {
          canvasClient = null;
          throw new Error(`Failed to connect to Canvas: ${error instanceof Error ? error.message : String(error)}`);
        }
      }

      case 'canvas_get_courses': {
        const client = getCanvasClient();
        const { enrollmentType } = args as { enrollmentType?: string };
        const courses = await client.getCourses(enrollmentType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(courses, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_course': {
        const client = getCanvasClient();
        const { courseId } = args as { courseId: string };
        const course = await client.getCourse(courseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(course, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_assignments': {
        const client = getCanvasClient();
        const { courseId } = args as { courseId: string };
        const assignments = await client.getCourseAssignments(courseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(assignments, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_assignment': {
        const client = getCanvasClient();
        const { courseId, assignmentId } = args as { courseId: string; assignmentId: string };
        const assignment = await client.getAssignment(courseId, assignmentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(assignment, null, 2),
            },
          ],
        };
      }

      case 'canvas_create_assignment': {
        const client = getCanvasClient();
        const { courseId, ...assignmentData } = args as any;
        const assignment = await client.createAssignment(courseId, assignmentData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(assignment, null, 2),
            },
          ],
        };
      }

      case 'canvas_update_assignment': {
        const client = getCanvasClient();
        const { courseId, assignmentId, ...assignmentData } = args as any;
        const assignment = await client.updateAssignment(courseId, assignmentId, assignmentData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(assignment, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_enrollments': {
        const client = getCanvasClient();
        const { courseId, enrollmentType } = args as { courseId: string; enrollmentType?: string };
        const enrollments = await client.getCourseEnrollments(courseId, enrollmentType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(enrollments, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_course_users': {
        const client = getCanvasClient();
        const { courseId, enrollmentType } = args as { courseId: string; enrollmentType?: string };
        const users = await client.getCourseUsers(courseId, enrollmentType);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(users, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_submissions': {
        const client = getCanvasClient();
        const { courseId, assignmentId } = args as { courseId: string; assignmentId: string };
        const submissions = await client.getAssignmentSubmissions(courseId, assignmentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(submissions, null, 2),
            },
          ],
        };
      }

      case 'canvas_grade_submission': {
        const client = getCanvasClient();
        const { courseId, assignmentId, userId, grade } = args as {
          courseId: string;
          assignmentId: string;
          userId: string;
          grade: string | number;
        };
        const submission = await client.gradeSubmission(courseId, assignmentId, userId, grade);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(submission, null, 2),
            },
          ],
        };
      }

      case 'canvas_search_users': {
        const client = getCanvasClient();
        const { searchTerm } = args as { searchTerm: string };
        const users = await client.searchUsers(searchTerm);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(users, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_user_profile': {
        const client = getCanvasClient();
        const { userId } = args as { userId: string };
        const user = await client.getUserProfile(userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(user, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_announcements': {
        const client = getCanvasClient();
        const { contextCodes, startDate, endDate } = args as {
          contextCodes?: string[];
          startDate?: string;
          endDate?: string;
        };
        const announcements = await client.getAnnouncements(contextCodes, startDate, endDate);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(announcements, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_course_announcements': {
        const client = getCanvasClient();
        const { courseId } = args as { courseId: string };
        const announcements = await client.getCourseAnnouncements(courseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(announcements, null, 2),
            },
          ],
        };
      }

      case 'canvas_create_announcement': {
        const client = getCanvasClient();
        const { courseId, ...announcementData } = args as {
          courseId: string;
          title: string;
          message: string;
          delayed_post_at?: string;
          lock_at?: string;
          require_initial_post?: boolean;
          published?: boolean;
        };
        const announcement = await client.createAnnouncement(courseId, announcementData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(announcement, null, 2),
            },
          ],
        };
      }

      case 'canvas_update_announcement': {
        const client = getCanvasClient();
        const { courseId, announcementId, ...announcementData } = args as {
          courseId: string;
          announcementId: string;
          title?: string;
          message?: string;
          delayed_post_at?: string;
          lock_at?: string;
          require_initial_post?: boolean;
          published?: boolean;
        };
        const announcement = await client.updateAnnouncement(courseId, announcementId, announcementData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(announcement, null, 2),
            },
          ],
        };
      }

      case 'canvas_delete_announcement': {
        const client = getCanvasClient();
        const { courseId, announcementId } = args as { courseId: string; announcementId: string };
        const result = await client.deleteAnnouncement(courseId, announcementId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'canvas_schedule_announcement': {
        const client = getCanvasClient();
        const { courseId, ...announcementData } = args as {
          courseId: string;
          title: string;
          message: string;
          delayed_post_at: string;
          lock_at?: string;
        };
        const announcement = await client.scheduleAnnouncement(courseId, announcementData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(announcement, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_course_rubrics': {
        const client = getCanvasClient();
        const { courseId } = args as { courseId: string };
        const rubrics = await client.getCourseRubrics(courseId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(rubrics, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_rubric': {
        const client = getCanvasClient();
        const { courseId, rubricId, includeAssessments } = args as {
          courseId: string;
          rubricId: string;
          includeAssessments?: string;
        };
        const rubric = await client.getRubric(courseId, rubricId, includeAssessments);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(rubric, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_account_rubrics': {
        const client = getCanvasClient();
        const { accountId } = args as { accountId: string };
        const rubrics = await client.getAccountRubrics(accountId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(rubrics, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_submission_rubric_assessment': {
        const client = getCanvasClient();
        const { courseId, assignmentId, userId } = args as {
          courseId: string;
          assignmentId: string;
          userId: string;
        };
        const assessment = await client.getSubmissionRubricAssessment(courseId, assignmentId, userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(assessment, null, 2),
            },
          ],
        };
      }

      case 'canvas_grade_with_rubric': {
        const client = getCanvasClient();
        const { courseId, assignmentId, userId, grade, rubricAssessment } = args as {
          courseId: string;
          assignmentId: string;
          userId: string;
          grade: string | number;
          rubricAssessment: any;
        };
        const submission = await client.gradeSubmissionWithRubric(courseId, assignmentId, userId, grade, rubricAssessment);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(submission, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_discussion_entries': {
        const client = getCanvasClient();
        const { courseId, topicId } = args as { courseId: string; topicId: string };
        const entries = await client.getDiscussionEntries(courseId, topicId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(entries, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_discussion_replies': {
        const client = getCanvasClient();
        const { courseId, topicId, entryId } = args as { courseId: string; topicId: string; entryId: string };
        const replies = await client.getDiscussionReplies(courseId, topicId, entryId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(replies, null, 2),
            },
          ],
        };
      }

      case 'canvas_post_discussion_entry': {
        const client = getCanvasClient();
        const { courseId, topicId, message } = args as { courseId: string; topicId: string; message: string };
        const entry = await client.postDiscussionEntry(courseId, topicId, message);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(entry, null, 2),
            },
          ],
        };
      }

      case 'canvas_post_discussion_reply': {
        const client = getCanvasClient();
        const { courseId, topicId, entryId, message } = args as {
          courseId: string;
          topicId: string;
          entryId: string;
          message: string;
        };
        const reply = await client.postDiscussionReply(courseId, topicId, entryId, message);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(reply, null, 2),
            },
          ],
        };
      }

      case 'canvas_review_posts_and_create_drafts': {
        const client = getCanvasClient();
        const { courseId, topicId, reviewPrompt } = args as {
          courseId: string;
          topicId: string;
          reviewPrompt?: string;
        };
        const drafts = await client.reviewStudentPostsAndCreateDrafts(courseId, topicId, reviewPrompt);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(drafts, null, 2),
            },
          ],
        };
      }

      case 'canvas_save_draft_response': {
        const client = getCanvasClient();
        const { topicId, entryId, message } = args as {
          topicId: number;
          entryId?: number;
          message: string;
        };
        const draft = await client.saveDraftResponse(topicId, entryId || null, message);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(draft, null, 2),
            },
          ],
        };
      }

      case 'canvas_publish_draft_response': {
        const client = getCanvasClient();
        const { courseId, draftId } = args as { courseId: string; draftId: string };
        const published = await client.publishDraftResponse(courseId, draftId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(published, null, 2),
            },
          ],
        };
      }

      case 'canvas_get_draft_responses': {
        const client = getCanvasClient();
        const drafts = await client.getDraftResponses();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(drafts, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function runServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Canvas MCP Tool started');
}

runServer().catch((error) => {
  console.error('Failed to run server:', error);
  process.exit(1);
});
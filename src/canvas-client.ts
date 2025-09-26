import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { CanvasConfig, Course, Assignment, User, Enrollment, Submission, GradebookEntry, DiscussionTopic, Announcement, Rubric, RubricAssessment, RubricAssessmentRequest, DiscussionEntry, DiscussionReply, DraftResponse } from './types.js';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export class CanvasClient {
  private client: AxiosInstance;
  private config: CanvasConfig;

  constructor(config: CanvasConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: `${config.baseUrl}/api/v1`,
      headers: {
        'Authorization': `Bearer ${config.accessToken}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async getCourses(enrollmentType?: string): Promise<Course[]> {
    const params: any = { per_page: 100 };
    if (enrollmentType) {
      params.enrollment_type = enrollmentType;
    }

    const response: AxiosResponse<Course[]> = await this.client.get('/courses', { params });
    return response.data;
  }

  async getCourse(courseId: string): Promise<Course> {
    const response: AxiosResponse<Course> = await this.client.get(`/courses/${courseId}`);
    return response.data;
  }

  async getCourseAssignments(courseId: string): Promise<Assignment[]> {
    const response: AxiosResponse<Assignment[]> = await this.client.get(`/courses/${courseId}/assignments`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async getAssignment(courseId: string, assignmentId: string): Promise<Assignment> {
    const response: AxiosResponse<Assignment> = await this.client.get(`/courses/${courseId}/assignments/${assignmentId}`);
    return response.data;
  }

  async createAssignment(courseId: string, assignmentData: Partial<Assignment>): Promise<Assignment> {
    const response: AxiosResponse<Assignment> = await this.client.post(`/courses/${courseId}/assignments`, {
      assignment: assignmentData
    });
    return response.data;
  }

  async updateAssignment(courseId: string, assignmentId: string, assignmentData: Partial<Assignment>): Promise<Assignment> {
    const response: AxiosResponse<Assignment> = await this.client.put(`/courses/${courseId}/assignments/${assignmentId}`, {
      assignment: assignmentData
    });
    return response.data;
  }

  async getCourseEnrollments(courseId: string, enrollmentType?: string): Promise<Enrollment[]> {
    const params: any = { per_page: 100 };
    if (enrollmentType) {
      params.type = [enrollmentType];
    }

    const response: AxiosResponse<Enrollment[]> = await this.client.get(`/courses/${courseId}/enrollments`, { params });
    return response.data;
  }

  async getAssignmentSubmissions(courseId: string, assignmentId: string): Promise<Submission[]> {
    const response: AxiosResponse<Submission[]> = await this.client.get(`/courses/${courseId}/assignments/${assignmentId}/submissions`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async gradeSubmission(courseId: string, assignmentId: string, userId: string, grade: string | number): Promise<Submission> {
    const response: AxiosResponse<Submission> = await this.client.put(`/courses/${courseId}/assignments/${assignmentId}/submissions/${userId}`, {
      submission: {
        posted_grade: grade
      }
    });
    return response.data;
  }

  async gradeSubmissionWithRubric(
    courseId: string,
    assignmentId: string,
    userId: string,
    grade: string | number,
    rubricAssessment: RubricAssessmentRequest
  ): Promise<Submission> {
    const response: AxiosResponse<Submission> = await this.client.put(`/courses/${courseId}/assignments/${assignmentId}/submissions/${userId}`, {
      submission: {
        posted_grade: grade
      },
      rubric_assessment: rubricAssessment
    });
    return response.data;
  }

  async getCourseUsers(courseId: string, enrollmentType?: string): Promise<User[]> {
    const params: any = { per_page: 100 };
    if (enrollmentType) {
      params.enrollment_type = [enrollmentType];
    }

    const response: AxiosResponse<User[]> = await this.client.get(`/courses/${courseId}/users`, { params });
    return response.data;
  }

  async searchUsers(searchTerm: string): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.client.get('/users', {
      params: {
        search_term: searchTerm,
        per_page: 100
      }
    });
    return response.data;
  }

  async getUserProfile(userId: string): Promise<User> {
    const response: AxiosResponse<User> = await this.client.get(`/users/${userId}/profile`);
    return response.data;
  }

  async getCourseGrades(courseId: string): Promise<any[]> {
    const response: AxiosResponse<any[]> = await this.client.get(`/courses/${courseId}/gradebook`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async bulkUpdateGrades(courseId: string, gradebookEntries: GradebookEntry[]): Promise<any> {
    const response = await this.client.post(`/courses/${courseId}/gradebook`, {
      gradebook_entries: gradebookEntries
    });
    return response.data;
  }

  async getAnnouncements(contextCodes?: string[], startDate?: string, endDate?: string): Promise<Announcement[]> {
    const params: any = { per_page: 100 };
    if (contextCodes) {
      params.context_codes = contextCodes;
    }
    if (startDate) {
      params.start_date = startDate;
    }
    if (endDate) {
      params.end_date = endDate;
    }

    const response: AxiosResponse<Announcement[]> = await this.client.get('/announcements', { params });
    return response.data;
  }

  async getCourseAnnouncements(courseId: string): Promise<Announcement[]> {
    const response: AxiosResponse<DiscussionTopic[]> = await this.client.get(`/courses/${courseId}/discussion_topics`, {
      params: {
        only_announcements: true,
        per_page: 100
      }
    });
    return response.data as Announcement[];
  }

  async createAnnouncement(courseId: string, announcementData: {
    title: string;
    message: string;
    delayed_post_at?: string;
    lock_at?: string;
    require_initial_post?: boolean;
    published?: boolean;
  }): Promise<Announcement> {
    const response: AxiosResponse<Announcement> = await this.client.post(`/courses/${courseId}/discussion_topics`, {
      title: announcementData.title,
      message: announcementData.message,
      is_announcement: true,
      delayed_post_at: announcementData.delayed_post_at,
      lock_at: announcementData.lock_at,
      require_initial_post: announcementData.require_initial_post,
      published: announcementData.published !== false
    });
    return response.data;
  }

  async updateAnnouncement(courseId: string, announcementId: string, announcementData: {
    title?: string;
    message?: string;
    delayed_post_at?: string;
    lock_at?: string;
    require_initial_post?: boolean;
    published?: boolean;
  }): Promise<Announcement> {
    const response: AxiosResponse<Announcement> = await this.client.put(`/courses/${courseId}/discussion_topics/${announcementId}`, {
      title: announcementData.title,
      message: announcementData.message,
      delayed_post_at: announcementData.delayed_post_at,
      lock_at: announcementData.lock_at,
      require_initial_post: announcementData.require_initial_post,
      published: announcementData.published
    });
    return response.data;
  }

  async deleteAnnouncement(courseId: string, announcementId: string): Promise<any> {
    const response = await this.client.delete(`/courses/${courseId}/discussion_topics/${announcementId}`);
    return response.data;
  }

  async scheduleAnnouncement(courseId: string, announcementData: {
    title: string;
    message: string;
    delayed_post_at: string;
    lock_at?: string;
  }): Promise<Announcement> {
    return this.createAnnouncement(courseId, {
      ...announcementData,
      published: false
    });
  }

  async getCourseRubrics(courseId: string): Promise<Rubric[]> {
    const response: AxiosResponse<Rubric[]> = await this.client.get(`/courses/${courseId}/rubrics`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async getRubric(courseId: string, rubricId: string, includeAssessments?: string): Promise<Rubric> {
    const params: any = {};
    if (includeAssessments) {
      params.include = includeAssessments;
    }

    const response: AxiosResponse<Rubric> = await this.client.get(`/courses/${courseId}/rubrics/${rubricId}`, { params });
    return response.data;
  }

  async getAccountRubrics(accountId: string): Promise<Rubric[]> {
    const response: AxiosResponse<Rubric[]> = await this.client.get(`/accounts/${accountId}/rubrics`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async getAccountRubric(accountId: string, rubricId: string, includeAssessments?: string): Promise<Rubric> {
    const params: any = {};
    if (includeAssessments) {
      params.include = includeAssessments;
    }

    const response: AxiosResponse<Rubric> = await this.client.get(`/accounts/${accountId}/rubrics/${rubricId}`, { params });
    return response.data;
  }

  async getSubmissionRubricAssessment(courseId: string, assignmentId: string, userId: string): Promise<RubricAssessment | null> {
    try {
      const response: AxiosResponse<any> = await this.client.get(`/courses/${courseId}/assignments/${assignmentId}/submissions/${userId}`, {
        params: { include: ['rubric_assessment'] }
      });
      return response.data.rubric_assessment || null;
    } catch (error) {
      return null;
    }
  }

  async getDiscussionEntries(courseId: string, topicId: string): Promise<DiscussionEntry[]> {
    const response: AxiosResponse<DiscussionEntry[]> = await this.client.get(`/courses/${courseId}/discussion_topics/${topicId}/entries`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async getDiscussionReplies(courseId: string, topicId: string, entryId: string): Promise<DiscussionReply[]> {
    const response: AxiosResponse<DiscussionReply[]> = await this.client.get(`/courses/${courseId}/discussion_topics/${topicId}/entries/${entryId}/replies`, {
      params: { per_page: 100 }
    });
    return response.data;
  }

  async postDiscussionEntry(courseId: string, topicId: string, message: string): Promise<DiscussionEntry> {
    const response: AxiosResponse<DiscussionEntry> = await this.client.post(`/courses/${courseId}/discussion_topics/${topicId}/entries`, {
      message: message
    });
    return response.data;
  }

  async postDiscussionReply(courseId: string, topicId: string, entryId: string, message: string): Promise<DiscussionReply> {
    const response: AxiosResponse<DiscussionReply> = await this.client.post(`/courses/${courseId}/discussion_topics/${topicId}/entries/${entryId}/replies`, {
      message: message
    });
    return response.data;
  }

  private async ensureDraftsDirectory(): Promise<string> {
    const draftsDir = path.join(process.cwd(), 'discussion_drafts');
    if (!existsSync(draftsDir)) {
      await mkdir(draftsDir, { recursive: true });
    }
    return draftsDir;
  }

  async saveDraftResponse(topicId: number, entryId: number | null, message: string): Promise<DraftResponse> {
    const draftsDir = await this.ensureDraftsDirectory();
    const draftId = `${topicId}_${entryId || 'new'}_${Date.now()}`;
    const draft: DraftResponse = {
      id: draftId,
      discussion_topic_id: topicId,
      entry_id: entryId || undefined,
      message: message,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_published: false
    };

    const filePath = path.join(draftsDir, `${draftId}.json`);
    await writeFile(filePath, JSON.stringify(draft, null, 2));
    return draft;
  }

  async getDraftResponses(): Promise<DraftResponse[]> {
    const draftsDir = await this.ensureDraftsDirectory();
    const drafts: DraftResponse[] = [];

    try {
      const files = await readFile(path.join(draftsDir, '*.json')).catch(() => '');
      // In a real implementation, you'd use readdir and iterate through files
      // For this demo, we'll return empty array if no drafts directory exists
    } catch (error) {
      return [];
    }

    return drafts;
  }

  async publishDraftResponse(courseId: string, draftId: string): Promise<DiscussionEntry | DiscussionReply> {
    const draftsDir = await this.ensureDraftsDirectory();
    const filePath = path.join(draftsDir, `${draftId}.json`);

    const draftContent = await readFile(filePath, 'utf-8');
    const draft: DraftResponse = JSON.parse(draftContent);

    let published;
    if (draft.entry_id) {
      // This is a reply to an existing entry
      published = await this.postDiscussionReply(courseId, draft.discussion_topic_id.toString(), draft.entry_id.toString(), draft.message);
    } else {
      // This is a new entry
      published = await this.postDiscussionEntry(courseId, draft.discussion_topic_id.toString(), draft.message);
    }

    // Mark draft as published and update
    draft.is_published = true;
    draft.updated_at = new Date().toISOString();
    await writeFile(filePath, JSON.stringify(draft, null, 2));

    return published;
  }

  async reviewStudentPostsAndCreateDrafts(courseId: string, topicId: string, reviewPrompt?: string): Promise<DraftResponse[]> {
    const entries = await this.getDiscussionEntries(courseId, topicId);
    const drafts: DraftResponse[] = [];

    for (const entry of entries) {
      // Simple review logic - in practice, you might use AI or more sophisticated analysis
      const studentPost = entry.message;
      const studentName = entry.user_name;

      // Generate a response based on the post content
      let responseMessage = '';
      if (reviewPrompt) {
        responseMessage = `${reviewPrompt}\n\nRegarding your post: Thank you for sharing your thoughts, ${studentName}. `;
      } else {
        responseMessage = `Thank you for your thoughtful post, ${studentName}. `;
      }

      // Add specific feedback based on post length and content
      if (studentPost.length > 500) {
        responseMessage += "I appreciate the depth of your analysis. ";
      } else if (studentPost.length < 100) {
        responseMessage += "Could you expand on your ideas a bit more? ";
      }

      // Look for key educational indicators
      if (studentPost.toLowerCase().includes('question') || studentPost.includes('?')) {
        responseMessage += "I see you have some questions - let's discuss this further. ";
      }

      if (studentPost.toLowerCase().includes('example') || studentPost.toLowerCase().includes('experience')) {
        responseMessage += "Your examples really help illustrate the concepts we're discussing. ";
      }

      responseMessage += "Keep up the great work!";

      // Save as draft
      const draft = await this.saveDraftResponse(parseInt(topicId), entry.id, responseMessage);
      drafts.push(draft);
    }

    return drafts;
  }
}
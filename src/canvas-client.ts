import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { CanvasConfig, Course, Assignment, User, Enrollment, Submission, GradebookEntry, DiscussionTopic, Announcement, Rubric, RubricAssessment, RubricAssessmentRequest } from './types.js';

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
}
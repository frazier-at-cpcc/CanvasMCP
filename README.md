# Canvas MCP Tool

A comprehensive Model Context Protocol (MCP) tool for Canvas LMS integration, designed for course instructors and developers to interact with Canvas programmatically. This tool provides 28 specialized functions covering all major Canvas operations from course management to automated discussion board interactions.

## Features

- **Course Management**: List, view, and manage courses
- **Assignment Operations**: Create, update, and manage assignments
- **Announcement System**: Create, schedule, update, and delete announcements
- **Discussion Board Management**: Read posts, create replies, and manage draft responses
- **Rubric Assessment**: Read rubrics, view assessments, and grade with rubrics
- **Student Management**: View enrollments and user profiles
- **Grading**: Grade submissions and manage gradebook entries
- **User Search**: Find users across the Canvas instance

## Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Canvas LMS instance with API access

### Setup Steps

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd CanvasMCP
   npm install
   ```

2. **Build the Project**
   ```bash
   npm run build
   ```

3. **Configure MCP Client**
   Add to your MCP client configuration:
   ```json
   {
     "mcpServers": {
       "canvas": {
         "command": "node",
         "args": ["./dist/index.js"],
         "cwd": "./path/to/CanvasMCP"
       }
     }
   }
   ```

## Configuration

Before using the tool, you need to configure your Canvas connection:

1. Obtain a Canvas API access token from your Canvas instance:
   - Go to Account → Settings → Approved Integrations
   - Click "New Access Token"
   - Save the generated token securely

2. Use the `canvas_configure` tool to set up your connection:
   ```json
   {
     "baseUrl": "https://your-institution.instructure.com",
     "accessToken": "your-canvas-api-token",
     "accountId": "optional-account-id"
   }
   ```

## Available Tools

### Configuration
- `canvas_configure` - Configure Canvas LMS connection

### Course Management
- `canvas_get_courses` - List courses for the authenticated user
- `canvas_get_course` - Get details of a specific course
- `canvas_get_course_users` - Get users enrolled in a course
- `canvas_get_enrollments` - Get enrollments for a course

### Assignment Management
- `canvas_get_assignments` - Get assignments for a course
- `canvas_get_assignment` - Get details of a specific assignment
- `canvas_create_assignment` - Create a new assignment
- `canvas_update_assignment` - Update an existing assignment

### Submissions and Grading
- `canvas_get_submissions` - Get submissions for an assignment
- `canvas_grade_submission` - Grade a student submission
- `canvas_grade_with_rubric` - Grade a submission using rubric criteria

### Announcements
- `canvas_get_announcements` - Get announcements across multiple contexts
- `canvas_get_course_announcements` - Get announcements for a specific course
- `canvas_create_announcement` - Create a new announcement
- `canvas_update_announcement` - Update an existing announcement
- `canvas_delete_announcement` - Delete an announcement
- `canvas_schedule_announcement` - Schedule an announcement for future posting

### Rubrics
- `canvas_get_course_rubrics` - Get all rubrics for a course
- `canvas_get_rubric` - Get details of a specific rubric with criteria and ratings
- `canvas_get_account_rubrics` - Get all rubrics for an account
- `canvas_get_submission_rubric_assessment` - Get rubric assessment for a submission

### Discussion Boards
- `canvas_get_discussion_entries` - Get all posts from a discussion topic
- `canvas_get_discussion_replies` - Get replies to a specific discussion entry
- `canvas_post_discussion_entry` - Post a new entry to a discussion
- `canvas_post_discussion_reply` - Reply to a specific discussion entry
- `canvas_review_posts_and_create_drafts` - Auto-review student posts and create draft responses
- `canvas_save_draft_response` - Save a draft response for later publication
- `canvas_publish_draft_response` - Publish a saved draft response
- `canvas_get_draft_responses` - Get all saved draft responses

### User Management
- `canvas_search_users` - Search for users across the Canvas instance
- `canvas_get_user_profile` - Get user profile information

## Tool Summary

**Total Tools: 28**

| Category | Tools | Description |
|----------|-------|-------------|
| **Configuration** | 1 | Initial setup and authentication |
| **Course Management** | 4 | Course listing, details, users, and enrollments |
| **Assignment Management** | 4 | Create, read, update assignments |
| **Grading & Submissions** | 3 | View submissions, grade with/without rubrics |
| **Announcements** | 6 | Create, schedule, update, delete announcements |
| **Rubrics** | 4 | Read rubrics and assessments |
| **Discussion Boards** | 8 | Read posts, create responses, manage drafts |
| **User Management** | 2 | Search users and view profiles |

## Key Workflows

### 🎓 **Instructor Efficiency**
- **Automated Discussion Feedback**: Review all student posts → Generate personalized responses → Save as drafts → Review & publish
- **Rubric-Based Grading**: Retrieve assignment rubrics → Apply detailed scoring → Provide criterion-specific feedback
- **Scheduled Communications**: Create and schedule announcements for optimal timing

### 🔧 **Developer Integration**
- **Bulk Operations**: Process multiple courses, assignments, or users programmatically
- **Data Analytics**: Extract course data, submission patterns, and engagement metrics
- **Workflow Automation**: Chain multiple Canvas operations for complex administrative tasks

## Usage Examples

### List Your Courses
```json
{
  "tool": "canvas_get_courses",
  "arguments": {
    "enrollmentType": "teacher"
  }
}
```

### Create an Assignment
```json
{
  "tool": "canvas_create_assignment",
  "arguments": {
    "courseId": "12345",
    "name": "Homework 1",
    "description": "Complete the exercises in Chapter 1",
    "points_possible": 100,
    "due_at": "2024-02-15T23:59:00Z",
    "submission_types": ["online_text_entry", "online_upload"]
  }
}
```

### Grade a Submission
```json
{
  "tool": "canvas_grade_submission",
  "arguments": {
    "courseId": "12345",
    "assignmentId": "67890",
    "userId": "54321",
    "grade": "85"
  }
}
```

### Create an Announcement
```json
{
  "tool": "canvas_create_announcement",
  "arguments": {
    "courseId": "12345",
    "title": "Important: Exam Next Week",
    "message": "<p>Don't forget we have our midterm exam next Wednesday at 2 PM. Please review chapters 1-5.</p>",
    "published": true
  }
}
```

### Schedule an Announcement
```json
{
  "tool": "canvas_schedule_announcement",
  "arguments": {
    "courseId": "12345",
    "title": "Assignment Due Tomorrow",
    "message": "<p>Reminder: Assignment 3 is due tomorrow by 11:59 PM.</p>",
    "delayed_post_at": "2024-02-14T09:00:00Z"
  }
}
```

### Get Course Announcements
```json
{
  "tool": "canvas_get_course_announcements",
  "arguments": {
    "courseId": "12345"
  }
}
```

### Get Course Rubrics
```json
{
  "tool": "canvas_get_course_rubrics",
  "arguments": {
    "courseId": "12345"
  }
}
```

### Get Rubric Details
```json
{
  "tool": "canvas_get_rubric",
  "arguments": {
    "courseId": "12345",
    "rubricId": "67890",
    "includeAssessments": "graded_assessments"
  }
}
```

### Grade with Rubric
```json
{
  "tool": "canvas_grade_with_rubric",
  "arguments": {
    "courseId": "12345",
    "assignmentId": "67890",
    "userId": "54321",
    "grade": "85",
    "rubricAssessment": {
      "crit1": {
        "points": 8,
        "comments": "Good work on this criterion"
      },
      "crit2": {
        "points": 5,
        "comments": "Perfect execution"
      }
    }
  }
}
```

### Get Submission Rubric Assessment
```json
{
  "tool": "canvas_get_submission_rubric_assessment",
  "arguments": {
    "courseId": "12345",
    "assignmentId": "67890",
    "userId": "54321"
  }
}
```

### Review Student Posts and Create Drafts
```json
{
  "tool": "canvas_review_posts_and_create_drafts",
  "arguments": {
    "courseId": "12345",
    "topicId": "98765",
    "reviewPrompt": "Focus on encouraging critical thinking and providing constructive feedback."
  }
}
```

### Get Discussion Entries
```json
{
  "tool": "canvas_get_discussion_entries",
  "arguments": {
    "courseId": "12345",
    "topicId": "98765"
  }
}
```

### Post Discussion Reply
```json
{
  "tool": "canvas_post_discussion_reply",
  "arguments": {
    "courseId": "12345",
    "topicId": "98765",
    "entryId": "11111",
    "message": "<p>Great point! Can you expand on how this relates to our reading?</p>"
  }
}
```

### Publish Draft Response
```json
{
  "tool": "canvas_publish_draft_response",
  "arguments": {
    "courseId": "12345",
    "draftId": "98765_11111_1703123456789"
  }
}
```

## File Structure

```
CanvasMCP/
├── src/
│   ├── index.ts          # Main MCP server
│   ├── canvas-client.ts  # Canvas API client
│   └── types.ts          # TypeScript definitions
├── dist/                 # Built JavaScript files
├── discussion_drafts/    # Local draft storage (auto-created)
├── openapi3.yaml         # Canvas API specification
├── package.json
├── tsconfig.json
└── README.md
```

## Draft Management

The tool includes a local draft management system for discussion responses:

- **Storage**: Drafts are saved as JSON files in the `discussion_drafts/` directory
- **Format**: `{topicId}_{entryId}_{timestamp}.json`
- **Persistence**: Drafts survive between sessions and can be reviewed before publishing
- **Metadata**: Each draft includes topic ID, entry ID, timestamp, and publication status

## Development

- `npm run dev` - Run in development mode with hot reload
- `npm run build` - Build the TypeScript project
- `npm run start` - Run the built project

### Adding New Features

1. Add types to `src/types.ts`
2. Implement methods in `src/canvas-client.ts`
3. Add MCP tools to `src/index.ts`
4. Update this README with new functionality

## API Reference

This tool is built using the Canvas LMS REST API. The OpenAPI specification is included in this repository (`openapi3.yaml`) and contains the complete API documentation.

## Security

- **API Tokens**: Store Canvas API tokens securely and never commit them to version control
- **Environment Variables**: Use secure configuration management for production deployments
- **Token Rotation**: Regularly rotate your Canvas API tokens for security
- **Permissions**: Ensure Canvas API tokens have only the necessary permissions for your use case

## Troubleshooting

### Common Issues

**Authentication Errors**
- Verify your Canvas API token is valid and not expired
- Check that the base URL matches your Canvas instance
- Ensure the token has sufficient permissions for the operations you're attempting

**Connection Issues**
- Confirm your Canvas instance URL is correct (include https://)
- Check network connectivity to your Canvas instance
- Verify API endpoints are accessible from your environment

**Draft Management**
- Drafts are stored locally in the `discussion_drafts/` directory
- If drafts aren't persisting, check file system permissions
- Draft IDs follow the format: `{topicId}_{entryId}_{timestamp}`

**MCP Integration**
- Ensure the MCP server is properly configured in your client
- Check that the built JavaScript files exist in the `dist/` directory
- Verify Node.js version compatibility (18+)

### Getting Help

1. Check the Canvas API documentation for endpoint-specific issues
2. Review the OpenAPI specification included in this repository
3. Enable debug logging to troubleshoot API calls
4. Verify tool parameters match the expected schema

## Contributing

This tool is built using the official Canvas LMS OpenAPI specification. When contributing:

1. Follow existing code patterns and TypeScript conventions
2. Add appropriate type definitions for new Canvas API responses
3. Include usage examples in the README for new tools
4. Test new functionality with a development Canvas instance

## License

This project is licensed under the Apache 2.0 License - see the Canvas OpenAPI specification license for details.

## Acknowledgments

- Built using the official Canvas LMS REST API
- Canvas OpenAPI specification from [Laura Schauer's repository](https://gitlab.com/lauraschauer/canvas-openapi-specification)
- Powered by the Model Context Protocol (MCP) SDK
# Team Messaging App 🚀

A collaborative messaging platform where team members can share images/screenshots, comment on posts, and communicate efficiently.

## Features ✨

- **User Authentication**: Secure registration and login with JWT
- **Image Sharing**: Upload and share screenshots/images with your team
- **Real-time Posts**: Create posts with titles, descriptions, and images
- **Comments**: Add and view comments on posts
- **Team Organization**: Posts are visible only to team members
- **Post Management**: Delete your own posts
- **Responsive Design**: Works on desktop and mobile

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Authentication**: JWT + bcryptjs
- **File Upload**: Multer

## Prerequisites

- Node.js (v14+)
- MongoDB (local or cloud)
- npm

## Installation

1. **Clone/Navigate to the project**:
   ```bash
   cd team-messaging-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure MongoDB**:
   - Update `.env` file with your MongoDB connection string
   - Default: `MONGO_URI=mongodb://localhost:27017/team-messaging`

4. **Update JWT Secret** (optional but recommended for production):
   - Edit `.env` and change `JWT_SECRET` to a strong secret

## Running the App

**Development mode**:
```bash
npm start
```

The app will be available at `http://localhost:5000`

## Project Structure

```
team-messaging-app/
├── models/
│   ├── User.js          # User schema
│   ├── Post.js          # Post schema
│   └── Comment.js       # Comment schema
├── server/
│   ├── app.js           # Express app setup
│   ├── routes.js        # API routes
│   └── auth.js          # JWT middleware
├── public/
│   ├── index.html       # Main HTML
│   ├── styles.css       # Styling
│   └── app.js           # Frontend JavaScript
├── uploads/             # Uploaded images (created automatically)
├── .env                 # Environment variables
└── package.json         # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user

### Posts
- `GET /api/posts` - Get all team posts
- `POST /api/posts` - Create new post (with image upload)
- `DELETE /api/posts/:postId` - Delete post

### Comments
- `POST /api/posts/:postId/comments` - Add comment to post

## Usage

1. **Register**: Create a new account with username, email, password, and team name
2. **Login**: Sign in with your credentials
3. **Share**: Click "Share with Team" to upload an image and add a post
4. **Comment**: Add comments to other team members' posts
5. **Delete**: Remove your own posts anytime

## Features to Implement (Future)

- [ ] Real-time updates with WebSockets
- [ ] Image editing before upload
- [ ] User profiles and avatars
- [ ] Reactions/Likes on posts
- [ ] Direct messaging
- [ ] Search posts functionality
- [ ] Cloud storage (AWS S3, etc.)
- [ ] Notifications

## Troubleshooting

**MongoDB connection error**:
- Make sure MongoDB is running locally or check your connection string in `.env`

**Port already in use**:
- Change `PORT` in `.env` to an available port

**Image upload fails**:
- Check that the `uploads/` directory has write permissions
- Ensure file size is under 10MB

## License

ISC

---

**Happy Sharing!** 🎉

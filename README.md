# HunioBlog — Blogging Platform

A production-ready blogging platform built with **Next.js 16** (App Router), **Supabase** (Auth + Postgres + Storage), **Tailwind CSS 4**, and **Google Gemini AI** for automatic post summarization.

## Features

- **Authentication** — Email/password via Supabase Auth
- **Role-based access** — Author, Viewer, and Admin roles with RLS
- **Blog CRUD** — Create, read, update, delete posts with image uploads
- **AI Summaries** — Auto-generated ~200-word summaries via Google Gemini
- **Comments** — Authenticated users can comment; admins can moderate
- **Search & Pagination** — Title-based search with paginated results
- **Admin Dashboard** — Overview of posts, comments, and users
- **Responsive UI** — Clean, minimal design with Tailwind CSS

## Tech Stack

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Framework  | Next.js 16 (App Router, TypeScript) |
| Database   | Supabase (Postgres)               |
| Auth       | Supabase Auth                     |
| Storage    | Supabase Storage                  |
| AI         | Google Gemini 2.0 Flash           |
| Styling    | Tailwind CSS 4                    |
| Deployment | Vercel                            |

## Setup

### 1. Clone & Install

```bash
git clone <repo-url>
cd blogging-hunio
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Copy your project URL and anon key from **Settings → API**

### 3. Google AI API Key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create an API key (free tier available)

### 4. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
GOOGLE_AI_API_KEY=your-google-ai-api-key
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout with Navbar
│   ├── page.tsx                # Home — post listing with search & pagination
│   ├── auth/
│   │   ├── login/page.tsx      # Login page
│   │   └── signup/page.tsx     # Signup page (role selection)
│   ├── posts/
│   │   ├── new/page.tsx        # Create post (authors/admins)
│   │   └── [id]/
│   │       ├── page.tsx        # Post detail + comments
│   │       ├── edit/page.tsx   # Edit post (author/admin)
│   │       └── DeletePostButton.tsx
│   └── admin/
│       ├── page.tsx            # Admin dashboard
│       └── AdminCommentRow.tsx
├── components/
│   ├── Navbar.tsx              # Navigation bar (role-aware)
│   ├── PostCard.tsx            # Post card for listing
│   ├── PostForm.tsx            # Reusable create/edit form
│   ├── CommentSection.tsx      # Comments with add/delete
│   ├── SearchBar.tsx           # Search input
│   ├── Pagination.tsx          # Page navigation
│   ├── SignOutButton.tsx       # Sign out action
│   └── Toast.tsx               # Toast notifications
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser Supabase client
│   │   ├── server.ts           # Server Supabase client
│   │   └── middleware.ts       # Session refresh middleware
│   ├── ai.ts                   # Google Gemini integration
│   └── actions/
│       ├── auth.ts             # Auth server actions
│       ├── posts.ts            # Post CRUD server actions
│       └── comments.ts         # Comment server actions
├── types/
│   └── index.ts                # TypeScript interfaces
└── middleware.ts               # Next.js middleware (auth guard)
```

## User Roles

| Role   | Can Create | Can Edit       | Can Delete     | Can Comment | Admin Panel |
| ------ | ---------- | -------------- | -------------- | ----------- | ----------- |
| Viewer | No         | No             | No             | Yes         | No          |
| Author | Yes        | Own posts      | Own posts      | Yes         | No          |
| Admin  | Yes        | Any post       | Any post/comment | Yes       | Yes         |

## Deployment (Vercel)

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy

## Notes

- **AI Summary** is generated asynchronously after post creation. It may take a few seconds to appear.
- **Image upload** uses Supabase Storage. Make sure the `post-images` bucket is created (the SQL schema handles this).
- Admin role must be assigned manually in the database (signup only allows viewer/author).

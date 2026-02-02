
import { Post, User, Story } from './types';

export const CURRENT_USER: User = {
  id: 'u1',
  username: 'steve_jobs',
  fullName: 'Steve Jobs',
  avatar: 'https://picsum.photos/seed/steve/200',
  bio: 'Design is not just what it looks like and feels like. Design is how it works.',
  postsCount: 42,
  followersCount: 1000,
  followingCount: 150,
  status: 'active', // Added missing required property
};

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    userId: 'u2',
    username: 'jony_ive',
    userAvatar: 'https://picsum.photos/seed/jony/200',
    imageUrl: 'https://picsum.photos/seed/post1/600/600',
    type: 'post', // Added missing required property
    caption: 'The precision of this design is just remarkable. Aluminum and glass in perfect harmony.',
    likes: 1240,
    likedBy: [], // Added missing required property
    comments: [
      { id: 'c1', userId: 'u4', username: 'phil_schiller', text: 'Can’t wait for everyone to see it!', createdAt: '2h' }
    ],
    createdAt: '3h',
    isLiked: false,
  },
  {
    id: 'p2',
    userId: 'u3',
    username: 'skoeumorph_fan',
    userAvatar: 'https://picsum.photos/seed/fan/200',
    imageUrl: 'https://picsum.photos/seed/post2/600/600',
    type: 'post', // Added missing required property
    caption: 'Check out this linen texture! Pure nostalgia.',
    likes: 850,
    likedBy: ['u1'], // Added missing required property
    comments: [],
    createdAt: '5h',
    isLiked: true,
  }
];

export const MOCK_STORIES: Story[] = [
  // Updated to match Story interface (userAvatar instead of avatar, adding required fields)
  { id: 's1', userId: 'u1', username: 'Your Story', userAvatar: CURRENT_USER.avatar, imageUrl: 'https://picsum.photos/seed/mys/400/700', viewed: false, createdAt: '1h', expiresAt: '24h' },
  { id: 's2', userId: 'u5', username: 'cook_t', userAvatar: 'https://picsum.photos/seed/tim/200', imageUrl: 'https://picsum.photos/seed/st1/400/700', viewed: false, createdAt: '2h', expiresAt: '24h' },
  { id: 's3', userId: 'u6', username: 'craig_f', userAvatar: 'https://picsum.photos/seed/craig/200', imageUrl: 'https://picsum.photos/seed/st2/400/700', viewed: true, createdAt: '3h', expiresAt: '24h' },
  { id: 's4', userId: 'u7', username: 'eddy_cue', userAvatar: 'https://picsum.photos/seed/eddy/200', imageUrl: 'https://picsum.photos/seed/st3/400/700', viewed: false, createdAt: '4h', expiresAt: '24h' },
];

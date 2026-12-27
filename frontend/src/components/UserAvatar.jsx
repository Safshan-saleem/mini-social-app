import { Avatar } from '@mui/material';
import { avatarColor } from '../utils.js';

export default function UserAvatar({ username, size = 40 }) {
  return (
    <Avatar aria-hidden sx={{ width: size, height: size, fontSize: size * 0.42, fontWeight: 700, bgcolor: avatarColor(username) }}>
      {username[0].toUpperCase()}
    </Avatar>
  );
}

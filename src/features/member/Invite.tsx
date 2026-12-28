import { FollowButton } from "./FollowButton";

/** Tấm mời lớn, thay cho nội dung cần đăng nhập. */
export const Invite = ({ title, text }: { title: string; text: string }) => (
  <div className="invite">
    <h2>{title}</h2>
    <p>{text}</p>
    <FollowButton />
  </div>
);

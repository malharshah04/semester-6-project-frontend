import { useLoad } from "../lib/load.js";
import { useSession } from "../lib/session.jsx";
import { Empty, Loaded } from "../ui/bits.jsx";
import { Composer, PostList } from "../ui/Post.jsx";

export default function Posts() {
  const { user } = useSession();
  const mine = useLoad(`/posts/by/${user.id}`);
  return (
    <div className="narrow">
      <h1>Your posts</h1>
      <Composer onPosted={(item) => mine.setData((list) => [item, ...(list || [])])} />
      <Loaded from={mine} empty={<Empty title="Nothing posted yet"><p>Show a picture of your first lesson.</p></Empty>}>{() => <PostList from={mine} canDelete />}</Loaded>
    </div>
  );
}

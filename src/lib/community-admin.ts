export async function adminDeleteCommunityPost(id: string): Promise<void> {
  const res = await fetch(`/api/community/posts/${id}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  const json = (await res.json()) as { success?: boolean; error?: string };
  if (!res.ok || !json.success) {
    throw new Error(json.error || "Could not delete that post.");
  }
}

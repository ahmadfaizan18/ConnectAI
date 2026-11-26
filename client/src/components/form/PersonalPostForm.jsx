import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { createPersonalPostAction } from "../../redux/actions/postActions";

const PersonalPostForm = () => {
  const dispatch = useDispatch();
  const formRef = useRef(null);
  const [postType, setPostType] = useState("text");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    const supportedPhotoTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ];
    if (!supportedPhotoTypes.includes(selected.type)) {
      event.target.value = "";
      setFile(null);
      setError("Choose a JPG, PNG, WEBP, GIF, or AVIF photo.");
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      event.target.value = "";
      setFile(null);
      setError("Photos must be 50 MB or smaller.");
      return;
    }
    setPostType("photo");
    setFile(selected);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (postType === "text" && !content.trim()) {
      setError("Write something before sharing your post.");
      return;
    }
    if (postType === "photo" && !file) {
      setError("Choose a photo to share.");
      return;
    }

    const formData = new FormData();
    formData.append("postType", postType);
    formData.append("content", content);
    if (file) formData.append("file", file);

    setLoading(true);
    setError("");
    const result = await dispatch(createPersonalPostAction(formData));
    setLoading(false);
    if (!result?.success) {
      setError(result?.error || "Your post could not be shared.");
      return;
    }

    setContent("");
    setFile(null);
    setPostType("text");
    formRef.current?.reset();
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mb-6 rounded-3xl border border-white/70 bg-white/95 p-4 shadow-soft sm:p-6"
    >
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Post type">
        {["text", "photo"].map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={postType === type}
            onClick={() => {
              setPostType(type);
              setError("");
              if (type === "text") setFile(null);
            }}
            className={`rounded-full px-4 py-2 text-sm font-bold capitalize transition ${
              postType === type
                ? "bg-ink-900 text-white"
                : "bg-background-100 text-ink-600 hover:bg-primary-50"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <label className="sr-only" htmlFor="personal-post-content">Post text or photo caption</label>
      <textarea
        id="personal-post-content"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        maxLength={3000}
        required={postType === "text"}
        placeholder={postType === "text" ? "What would you like to share?" : "Write a caption (optional)"}
        className="min-h-28 w-full resize-y rounded-2xl border border-ink-200 bg-background-100/60 p-4 text-ink-800 placeholder:text-ink-400 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100"
      />

      {postType === "photo" && (
        <div className="mt-4">
          <label className="inline-flex cursor-pointer items-center rounded-xl border border-primary-200 bg-primary-50 px-4 py-2 text-sm font-bold text-primary-700 hover:bg-primary-100">
            Choose photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          {file && <span className="ml-3 text-sm text-ink-500">{file.name}</span>}
          {previewUrl && (
            <img className="mt-4 max-h-80 rounded-2xl object-contain" src={previewUrl} alt="Selected post preview" />
          )}
        </div>
      )}

      {error && <p className="mt-3 text-sm font-medium text-red-600" role="alert">{error}</p>}
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs text-ink-400">Only your followers can see your posts.</span>
        <button
          type="submit"
          disabled={loading || (postType === "text" && !content.trim()) || (postType === "photo" && !file)}
          className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sharing..." : "Share post"}
        </button>
      </div>
    </form>
  );
};

export default PersonalPostForm;

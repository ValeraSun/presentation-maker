import PocketBase from "pocketbase";

const pb = new PocketBase(
	import.meta.env.VITE_API_URL || "http://127.0.0.1:8090",
);
pb.autoCancellation(false);

export { pb };

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase/config";

export async function uploadResume(file) {
  const storageRef = ref(
    storage,
    `resumes/${Date.now()}-${file.name}`
  );

  await uploadBytes(storageRef, file);

  return await getDownloadURL(storageRef);
}
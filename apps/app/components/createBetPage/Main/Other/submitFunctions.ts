import { toast } from "react-toastify";
import axios from "axios";
import notify from "utils/notify";
import { ImageContainers, LogType } from "utils/types.type";

const imageUpload = async (file: File, uploadOn: string = ImageContainers.PINATA, apiKey?: string) => {
  const data = new FormData();
  data.append("file", file);

  switch (uploadOn) {
    case ImageContainers.NFT_STORAGE:
      try {
        if (!apiKey) {
          throw new Error("User's NFT_STORAGE Api Key not set");
        }

        const headers = {
          authorization: `Bearer ${apiKey}`,
        };

        const result = await axios.post(process.env.NFT_STORAGE_UPLOAD_URL as string, file, {
          headers,
        });

        if (result.data.value) return `ipfs://${result.data.value.cid}`;
      } catch (error: any) {
        toast.error("Error occurred while uploading image");
        notify(error, LogType.ERROR);
      }
      break;

    case ImageContainers.PINATA:
      try {
        const storageToken = process.env.NEXT_PUBLIC_PINATA_STORAGE_TOKEN;
        if (!storageToken) {
          throw new Error("Pinata storage token not set");
        }

        const pinataUrl = "https://api.pinata.cloud/pinning/pinFileToIPFS";
        const headers = {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${storageToken}`,
        };

        data.append(
          "pinataOptions",
          JSON.stringify({
            groupId: process.env.NEXT_PUBLIC_PINATA_GROUP_ID,
          })
        );

        const result = await axios.post(pinataUrl, data, {
          headers,
        });

        if (result.data?.IpfsHash) {
          return `ipfs://${result.data.IpfsHash}`;
        }
      } catch (error: any) {
        toast.error("Error occurred while uploading image to Pinata");
        notify(error, LogType.ERROR);
      }
      break;

    default:
      return;
  }
};

export const dataUrlToFile = async (dataUrl: string, filename: string) => {
  const arr = dataUrl.split(",");
  if (arr.length < 2) return undefined;
  const mimeArr = arr[0].match(/:(.*?);/);
  if (!mimeArr || mimeArr.length < 2) return undefined;
  const mime = mimeArr[1],
    buff: any = Buffer.from(arr[1], "base64");
  return new File([buff], filename.replaceAll("/", "_"), { type: mime });
};

export const uploadFiles = async (images: string[], userApiKey?: string) => {
  const iPFSHashArray: string[] = [];
  try {
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      const title = `${i}`;

      if (image) {
        const file = await dataUrlToFile(image, title);
        if (file) {
          const result = await imageUpload(file, process.env.IPFS_PROVIDER, userApiKey);
          if (result) iPFSHashArray.push(result);
        }
      }
    }
    return iPFSHashArray;
  } catch (error: any) {
    notify(error);
    toast.error("Problem creating uploading files to IPFS");
    notify(`Uploading files to IPFS failed with: ${error.toString()}`, LogType.ERROR);
  }
};

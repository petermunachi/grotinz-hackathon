import dynamic from "next/dynamic";

const ConcordiumVerifyGate = dynamic(() => import("./ConcordiumVerifyGate"), {
  ssr: false,
});

export default ConcordiumVerifyGate;
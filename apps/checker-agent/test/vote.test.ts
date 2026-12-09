import { describe, expect, it } from "vitest";
import { submitChallengeVoteAbi } from "../src/services/vote";

describe("submitChallengeVoteAbi", () => {
  it("encodes submitChallengeVote(uint256,uint8)", () => {
    expect(submitChallengeVoteAbi).toHaveLength(1);
    expect(submitChallengeVoteAbi[0].name).toBe("submitChallengeVote");
    expect(submitChallengeVoteAbi[0].stateMutability).toBe("nonpayable");
    expect(submitChallengeVoteAbi[0].inputs.map((input) => input.type)).toEqual(["uint256", "uint8"]);
    expect(submitChallengeVoteAbi[0].inputs.map((input) => input.name)).toEqual(["vmId", "outcomeIndex"]);
  });
});

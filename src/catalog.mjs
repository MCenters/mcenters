export const discord = "https://dsc.gg/mcenters";
export const categories = [
  {
    slug:"wildlife", name:"Wildlife",
    title:"Minecraft Bedrock Animal & Wildlife Add-ons",
    summary:"Find wild animals for Minecraft Bedrock. Learn where to look, what to bring and how to watch animal behavior in your world.",
    art:"wild2.webp"
  }
];
// Each release references a physical file. build.mjs gets its version, Bedrock
// requirement, size and digest from that archive. Keep old notes under their own version.
export const entries = [
  {
    slug:"red-panda", name:"Red Panda", categorySlug:"wildlife",
    art:"wild0.webp", localTrailer:"trailer.mp4", poster:"poster.webp",
    download:"M_Centers_Red_Panda_2.1.3.mcaddon",
    summary:"Meet wild red pandas in Minecraft Bedrock bamboo jungles. Download the free add-on with 23 animations and a 3D field guide you can read in-game.",
    notes:{
      "2.1.3":[
        "Players receive a field guide once per world. If your inventory is full, free a slot and delivery will retry.",
        "Turning a page keeps the paper animation and skips the standard item-use motion.",
        "Changing items during a turn cancels the turn. Nearby sprints now interrupt the wait before sleep."
      ],
      "2.1.2":["The guide gained a two-sided page turn. Only the open spread remains visible after each turn."]
    }
  }
];

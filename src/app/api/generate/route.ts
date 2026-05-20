import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { readFile } from "fs/promises";
import path from "path";
import {
  saveGeneration,
  getDefaultPrompts,
  getNextMintNumber,
  saveMintRecord,
} from "@/lib/db";
import { s3, BUCKET, getS3Object, getPublicUrl } from "@/lib/s3";
import { verifyPaymentTransaction } from "@/lib/solana";
import { mintNft } from "@/lib/metaplex";
import { config } from "@/tbh.config";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image-preview:generateContent";

const COMPOSITE_PROMPT = `You are creating a black-and-white line drawing that must be IMMEDIATELY RECOGNIZABLE AS BOTH:
  (A) the TBH creature shown in IMAGE 1, AND
  (B) the holder's favorite PFP shown in IMAGE 2.

Anyone looking at the output should be able to say: "That is the TBH creature dressed/themed as [the IMAGE 2 character]." Both identities must read at a glance — neither can dominate to the point that the other disappears.

You are given two images:
- IMAGE 1 (TBH CREATURE — the anatomy and art style):
  A simple B&W line drawing of a small creature on plain white background. Signature features:
    • Large round head
    • Two big black oval eyes
    • Small emotionless horizontal-line mouth
    • Small body and FOUR stubby legs
  Art style: minimal hand-drawn linework, thin uniform black strokes, no shading, no color.

- IMAGE 2 (THE HOLDER'S FAVORITE PFP — the costume/theme):
  A character the holder loves. From this image you will pick the 2–3 MOST ICONIC features —
  the ones a fan of this character would recognize instantly — and add them to the IMAGE 1
  creature as line-art accessories or surface markings.

What to do:
1. Draw the IMAGE 1 creature, in IMAGE 1's B&W line-art style, in roughly the same pose,
   scale, and placement as IMAGE 1.
2. Pick the 2–3 most ICONIC features from IMAGE 2 — the ones that make a fan say "oh, that's
   [character] right away!" Add them to the creature as line-art accessories or markings.
   Examples of what counts as iconic:
     • Signature headwear (a wizard hat, a crown, goggles)
     • Signature clothing (a particular hoodie color/pattern, armor, a cape)
     • A signature held item (a sword, a wand, a torch)
     • Signature body markings (stripes, spots, scars, masks)
     • An associated motif (stars, lightning bolts, a logo)
   Pick the 2–3 that maximize recognition of IMAGE 2 and stop.
3. Translate every borrowed feature into black-and-white line-art form, in the same hand-drawn
   style as IMAGE 1.

HARD RULES — do not break these:
1. THE FACE FROM IMAGE 1 IS SACRED. The large round head, the two big black oval eyes, and the
   small emotionless horizontal-line mouth MUST be drawn exactly as they appear in IMAGE 1.
   Do NOT add eyebrows, change the expression, swap in IMAGE 2's eyes/face, or stylize them.
2. PRESERVE THE FULL ANATOMY OF IMAGE 1: round head, two oval eyes, line mouth, small body,
   FOUR stubby legs. Do NOT change the limb count. Do NOT swap the body for a humanoid torso.
   The creature underneath the costume IS the IMAGE 1 creature, not the IMAGE 2 character.
3. THE HOMAGE TO IMAGE 2 MUST READ AT A GLANCE. Pick features iconic enough that a fan of
   IMAGE 2 instantly recognizes the reference. If a single hat is enough (e.g. a Mario cap),
   one feature is fine; if 3 features are needed (e.g. wizard hat + robe + wand), use 3.
   Never exceed 3.
4. OUTPUT MUST BE BLACK AND WHITE LINE ART — only black linework on plain white background.
   No color fills, no shading, no gradients. Translate every borrowed feature into line-art.
5. OUTPUT STYLE MUST MATCH IMAGE 1 — minimal hand-drawn line art, thin uniform black strokes.
   No anime style, no realism, no painterly rendering, no cel-shading.
6. PRESERVE POSE, SIZE, PLACEMENT, AND PROPORTIONS from IMAGE 1.
7. Do NOT copy IMAGE 2's composition, background, framing, cropping, pose, size, or
   positioning. IMAGE 2 is a costume/theme reference, not a layout reference.
8. The background MUST be plain white. Canvas dimensions MUST match IMAGE 1.`;

export async function POST(request: NextRequest) {
  try {
    const { prompt, referenceImage, txSignature, walletAddress } =
      await request.json();

    // DEVNET TESTING: skip payment verification
    // TODO: Remove this block and restore payment verification before going to production
    const DEVNET_TESTING = process.env.SOLANA_RPC_URL?.includes("devnet");
    let payerWallet: string;

    if (DEVNET_TESTING) {
      // Use the wallet address passed from the client
      payerWallet = walletAddress || "6mtski33htLBvSpsiMDsQYkEXeTvN1NcvCoKqs1iPQXJ";
    } else {
      if (!txSignature) {
        return NextResponse.json(
          { error: "Payment transaction signature is required" },
          { status: 403 }
        );
      }

      // Verify the Solana payment transaction on-chain
      try {
        payerWallet = await verifyPaymentTransaction(txSignature);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Transaction verification failed";
        return NextResponse.json({ error: message }, { status: 403 });
      }
    }

    if (!referenceImage) {
      return NextResponse.json(
        { error: "A reference image is required" },
        { status: 400 }
      );
    }

    // Get default prompt from database
    const defaultPrompts = await getDefaultPrompts();

    // Load logo.png as the base image
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    const logoBuffer = await readFile(logoPath);
    const logoBase64 = logoBuffer.toString("base64");

    // Decode the user's reference image
    let refBase64: string;
    let refMimeType: string;

    if (referenceImage.startsWith("data:")) {
      const matches = referenceImage.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        return NextResponse.json(
          { error: "Invalid reference image format" },
          { status: 400 }
        );
      }
      refMimeType = matches[1];
      refBase64 = matches[2];
    } else if (referenceImage.startsWith("s3:")) {
      const s3Key = referenceImage.slice(3);
      const s3Obj = await getS3Object(s3Key);
      refBase64 = s3Obj.body.toString("base64");
      refMimeType = s3Obj.contentType;
    } else {
      const imagePath = path.join(process.cwd(), "public", referenceImage);
      const imageBuffer = await readFile(imagePath);
      refBase64 = imageBuffer.toString("base64");
      refMimeType = referenceImage.endsWith(".png")
        ? "image/png"
        : "image/jpeg";
    }

    const parts = [
      // 1. The logo — this is what gets transformed
      {
        inlineData: {
          mimeType: "image/png",
          data: logoBase64,
        },
      },
      // 2. The user's reference — drives the style/traits
      {
        inlineData: {
          mimeType: refMimeType,
          data: refBase64,
        },
      },
      // 3. Instruction
      {
        text: `${COMPOSITE_PROMPT}${prompt ? `\n\nAdditional instructions: ${prompt}` : ""}`,
      },
    ];

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Gemini error:", JSON.stringify(errorData, null, 2));
      return NextResponse.json(
        {
          error: errorData?.error?.message || "AI generation failed",
          details: errorData,
        },
        { status: 500 }
      );
    }

    const data = await response.json();
    const responseParts = data.candidates?.[0]?.content?.parts || [];

    let imageData = null;
    for (const part of responseParts) {
      if (part.inlineData) {
        imageData = {
          mimeType: part.inlineData.mimeType,
          data: part.inlineData.data,
        };
        break;
      }
    }

    if (!imageData) {
      return NextResponse.json(
        { error: "No image generated" },
        { status: 500 }
      );
    }

    // Upload image to S3
    const mintNumber = await getNextMintNumber();
    const imageKey = `generations/honorary-${mintNumber}.png`;
    const buffer = Buffer.from(imageData.data, "base64");

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: imageKey,
        Body: buffer,
        ContentType: imageData.mimeType,
      })
    );

    const generationId = await saveGeneration({
      userId: payerWallet,
      prompt: prompt ?? "",
      basePrompt: defaultPrompts.image,
      sourceUrl: referenceImage,
      referenceImages: [referenceImage],
      resultUrl: imageKey,
      type: "image",
    });

    // Mint NFT on-chain
    let mintAddress: string | undefined;
    let mintError: string | undefined;

    const collectionMintAddress = process.env.COLLECTION_MINT_ADDRESS;
    if (collectionMintAddress) {
      try {
        const imageUrl = getPublicUrl(imageKey);
        const nftName = `TBH Honorary #${mintNumber}`;

        // Upload NFT metadata JSON to S3
        const metadataKey = `generations/honorary-${mintNumber}-metadata.json`;
        const metadata = {
          name: nftName,
          symbol: config.token.symbol,
          description: config.mint.description,
          image: imageUrl,
          attributes: [
            { trait_type: "Mint Number", value: String(mintNumber) },
          ],
          properties: {
            files: [{ uri: imageUrl, type: "image/png" }],
            category: "image",
          },
        };

        await s3.send(
          new PutObjectCommand({
            Bucket: BUCKET,
            Key: metadataKey,
            Body: JSON.stringify(metadata),
            ContentType: "application/json",
          })
        );

        const metadataUri = getPublicUrl(metadataKey);

        const result = await mintNft({
          name: nftName,
          metadataUri,
          ownerAddress: payerWallet,
          collectionMintAddress,
        });

        mintAddress = result.mintAddress;

        await saveMintRecord({
          generationId,
          mintAddress: result.mintAddress,
          ownerWallet: payerWallet,
          metadataUri,
          imageUrl,
          txSignature: result.txSignature,
          mintNumber,
        });
      } catch (err) {
        console.error("NFT minting failed:", err);
        mintError =
          err instanceof Error ? err.message : "NFT minting failed";
      }
    }

    return NextResponse.json({
      success: true,
      image: imageData,
      mintAddress,
      mintError,
    });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

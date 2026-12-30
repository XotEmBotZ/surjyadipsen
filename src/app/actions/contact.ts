"use server";

import { getPostHogClient } from "@/lib/posthog-server";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
};

const transmissionError: ContactFormState = {
  status: "error",
  message: "Failed to send transmission. Please try again.",
};

function getTrimmedField(formData: FormData, field: string) {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendContactMessage(
  _prevState: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  if (getTrimmedField(formData, "website")) {
    return {
      status: "success",
      message: "Transmission received. I'll respond within 48 hours.",
    };
  }

  const name = getTrimmedField(formData, "name");
  const email = getTrimmedField(formData, "email");
  const message = getTrimmedField(formData, "message");

  if (!name || name.length > 120) {
    return {
      status: "error",
      message: "Enter a name between 1 and 120 characters.",
    };
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      status: "error",
      message: "Enter a valid email address of at most 254 characters.",
    };
  }

  if (!message || message.length > 2000) {
    return {
      status: "error",
      message: "Enter a message between 1 and 2,000 characters.",
    };
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error("DISCORD_WEBHOOK_URL is not defined");
    return {
      status: "error",
      message: "Contact channel is temporarily unavailable.",
    };
  }

  const discordMessage = {
    embeds: [
      {
        title: "New Transmission Received",
        color: 0, // Black/Primary
        description: `**TRANSMISSION_DATA**\n${message}`,
        fields: [
          {
            name: "OPERATOR_IDENTITY",
            value: name,
            inline: true,
          },
          {
            name: "CONTACT_LINK",
            value: email,
            inline: true,
          },
        ],
        timestamp: new Date().toISOString(),
        footer: {
          text: "FIELD NOTES TECHNICAL LEDGER // SECURE CHANNEL V.04",
        },
      },
    ],
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(discordMessage),
    });

    if (!response.ok) {
      console.error("Discord webhook returned HTTP", response.status);
      return transmissionError;
    }
  } catch {
    console.error("Failed to send transmission to Discord");
    return transmissionError;
  }

  try {
    const posthog = getPostHogClient();
    if (posthog) {
      posthog.capture({
        distinctId: email,
        event: "contact_form_submitted",
        properties: { name, email },
      });
      await posthog.shutdown();
    }
  } catch (error) {
    console.error("Contact submission analytics failed:", error);
  }

  return {
    status: "success",
    message: "Transmission received. I'll respond within 48 hours.",
  };
}

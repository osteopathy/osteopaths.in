import type { FieldRecord, FlattenInferFieldValue } from "#/components/form/config";
import { fetchCities, fetchCountries, fetchStates } from "#/components/address-field/geo";
import { defineForm } from "#/components/form/schema";

type DayCode = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

type ScheduleValue = {
	timezone: string;
	weekly: Record<DayCode, Array<{ start: string; end: string }>>;
	dateOverrides: Array<unknown>;
	bufferBefore: number;
	bufferAfter: number;
};

type LocationValue = {
	type?: string;
	name?: string;
	housenumber?: string;
	street?: string;
	district?: string;
	city?: string;
	county?: string;
	state?: string;
	postcode?: string;
	country?: string;
	label?: string;
};

const AREA_TYPES = ["district", "city", "town", "village", "locality", "county", "state", "country"];

function createEmptySchedule(): ScheduleValue {
	return {
		timezone: "Asia/Kolkata",
		weekly: {
			Mon: [],
			Tue: [],
			Wed: [],
			Thu: [],
			Fri: [],
			Sat: [],
			Sun: []
		},
		dateOverrides: [],
		bufferBefore: 0,
		bufferAfter: 0
	};
}

function validateScheduleHasWorkingHours(value: unknown) {
	if (!value || typeof value !== "object") {
		return "Add at least one working day and time slot.";
	}

	const schedule = value as Partial<ScheduleValue>;
	const weekly = schedule.weekly ?? {};
	const slots = Object.values(weekly).flatMap((day) => (Array.isArray(day) ? day : []));

	if (slots.length === 0) {
		return "Add at least one working day and time slot.";
	}

	for (const slot of slots) {
		if (!slot || typeof slot !== "object") {
			return "Each working slot must have a start and end time.";
		}

		const { start, end } = slot as { start?: string; end?: string };
		if (!start || !end) {
			return "Each working slot must have a start and end time.";
		}

		if (start >= end) {
			return "Each working slot must end after it starts.";
		}
	}

	return true;
}

function isValidEmail(value: unknown) {
	if (!value) return true;
	return /^\S+@\S+\.\S+$/.test(String(value)) || "Please enter a valid email address.";
}

function isValidUrl(value: unknown) {
	if (!value) return true;
	try {
		new URL(String(value));
		return true;
	} catch {
		return "Please enter a valid URL.";
	}
}

function isNonNegativeNumber(label: string) {
	return (value: unknown) => {
		if (value === undefined || value === null || value === "") return true;
		const numeric = Number(value);
		if (Number.isNaN(numeric)) return `${label} must be a number.`;
		return numeric >= 0 || `${label} cannot be negative.`;
	};
}

export const onboardingFields = {
	photo: {
		type: "file",
		label: "Your Profile Photo",
		description: "This is the photo patients will see when they view your profile.",
		required: true,
		image: true,
		accept: "image/*"
	},
	gp1: {
		fullName: {
			type: "text",
			label: "Your Name",
			required: true,
			minLength: 2,
			placeholder: "e.g. Dr. Priya Sharma"
		},
		placeName: {
			type: "text",
			label: "Clinic Name (Optional)",
			placeholder: "e.g. Holistic Osteopathy Clinic"
		}
	},
	email: {
		type: "text",
		label: "Your email address",
		required: true,
		placeholder: "you@example.com",
		description:
			"We'll send a magic link to this address if you ever want to edit your listing — it's kept private and won't be shown on your profile.",
		validator: isValidEmail
	},
	grp4: {
		description: {
			type: "textarea",
			label: "Your Bio",
			placeholder:
				"A short professional bio — your background, approach and experience as an osteopath",
			description: "This is the bio patients will see when they view your profile.",
			maxLength: 2000
		},
		weekly: {
			type: 'fieldset',
			label: "Weekly Hours",
			fields: {
				'mon': {
					type: 'fieldlist',
					label: "Monday hours",
					variant: '2',
					field: {
						type: 'fieldset',
						fields: {
							gp: {
								startTime: {
									type: 'select',
									label: "Start Time",
									items: [{
										label: "11:00",
										value: "14:00"
									}]
								},
								endTime: {
									type: 'select',
									label: "End Time",
									items: [{
										label: "11:00",
										value: "14:00"
									}]
								}
							}
						},
					}
				},
				'tue': {
					type: 'fieldlist',
					label: "Tuesday hours",
					field: {
						type: 'fieldset',
						label: "Timings",
						fields: {
							gp: {
								startTime: {
									type: 'select',
									label: "Start Time",
									items: [{
										label: "11:00",
										value: "14:00"
									}]
								},
								endTime: {
									type: 'select',
									label: "End Time",
									items: [{
										label: "11:00",
										value: "14:00"
									}]
								}
							}
						},
					}
				}
			},
		},
	},
	address: {
		type: "fieldset",
		label: "Address",
		description: "This is the address patients will see when they view your profile.",
		fields: {
			street: {
				type: "text",
				label: "Street address",
				required: true,
				placeholder: "e.g. 2nd Floor, Wellness Plaza, MG Road"
			},
			grp: {
				country: {
					type: "select",
					label: "Country",
					required: true,
					defaultValue: "India",
					items: async () => fetchCountries(),
					linked: () => [
						{ path: "address.state", value: "" },
						{ path: "address.city", value: "" }
					]
				},
				state: {
					type: "select",
					label: "State",
					required: true,
					dependsOn: ["address.country"],
					items: async ({ getValue }) => fetchStates(String(getValue("address.country") ?? "")),
					linked: () => [{ path: "address.city", value: "" }]
				},
			},
			grp2: {
				city: {
					type: "select",
					label: "City",
					required: true,
					dependsOn: ["address.country", "address.state"],
					items: async ({ getValue }) => fetchCities(
						String(getValue("address.country") ?? ""),
						String(getValue("address.state") ?? "")
					)
				},
				postalCode: {
					type: "text",
					label: "Postal code (PIN / ZIP)",
					placeholder: "e.g. 411001"
				}
			}
		}
	},
	grp0: {
		supportPhone: {
			type: "text",
			label: "Support Phone number",
			description: "This is the number patients will call to reach you out.",
			required: true,
			placeholder: "+91 98765 43210"
		},
		supportEmail: {
			type: "text",
			label: "Support Email Address",
			description: "This is the email address patients will use to contact you.",
			required: true,
			placeholder: "contact@yourosteopathy.com",
			validator: isValidEmail
		}
	},
	grpWhatsapp: {
		whatsappNumber: {
			type: "text",
			label: "WhatsApp Number",
			description:
				"Patients' appointment requests will be sent to this number on WhatsApp. Leave empty to use your support phone number.",
			placeholder: "+91 98765 43210"
		}
	},
	grp1: {
		yearsOfExperience: {
			type: "number",
			label: "Years of experience",
			required: true,
			placeholder: "e.g. 8",
			validator: isNonNegativeNumber("Years of experience")
		},
		patientsTreated: {
			type: "number",
			label: "Number of patients treated till date",
			required: true,
			placeholder: "e.g. 500",
			validator: isNonNegativeNumber("Number of patients treated")
		}
	},
	schedule: {
		type: "schedule",
		label: "Your weekly schedule",
		required: true,
		description:
			"Set the days and hours patients can visit you. You can fine-tune specific dates later.",
		defaultValue: createEmptySchedule(),
		validator: validateScheduleHasWorkingHours
	},
	grp5: {
		bookingLink: {
			type: "text",
			label: "Booking link (optional)",
			placeholder: "https://calendly.com/yourname",
			description:
				"Already use a scheduling tool? Paste the link here and we'll send patients straight there instead of showing our built-in booking form.",
			validator: isValidUrl
		},
		googleMapLink: {
			type: "text",
			label: "Google Maps link (optional)",
			placeholder: "https://maps.google.com/?q=...",
			description:
				"Paste your clinic's Google Maps link and we'll use it instead of guessing directions from your address.",
			validator: isValidUrl
		}
	},
	services: {
		type: "fieldlist",
		label: "Services offered",
		field: {
			type: "fieldset",
			label: "Service",
			fields: {
				name: {
					type: "text",
					label: "Service name",
					required: true,
					placeholder: "e.g. Initial Consultation"
				},
				description: {
					type: "textarea",
					label: "Description",
					placeholder: "What does this session include?"
				},
				duration: {
					type: "text",
					label: "Duration",
					required: true,
					placeholder: "e.g. 45 minutes"
				},
				currency: {
					type: "select",
					label: "Currency",
					required: true,
					items: [
						{ label: "INR — Indian Rupee", value: "INR" },
						{ label: "USD — US Dollar", value: "USD" },
						{ label: "EUR — Euro", value: "EUR" },
						{ label: "GBP — British Pound", value: "GBP" },
						{ label: "AUD — Australian Dollar", value: "AUD" },
						{ label: "CAD — Canadian Dollar", value: "CAD" }
					]
				},
				price: {
					type: "number",
					label: "Price",
					required: true,
					placeholder: "e.g. 1500",
					validator: isNonNegativeNumber("Price")
				}
			}
		}
	},
	testimonials: {
		type: "fieldlist",
		label: "Written testimonials",
		description: "Share a few written words from patients you have treated.",
		field: {
			type: "fieldset",
			label: "Testimonial",
			fields: {
				patientPhoto: {
					type: "file",
					label: "Patient photo",
					image: true,
					accept: "image/*"
				},
				patientName: {
					type: "text",
					label: "Patient name",
					required: true,
					placeholder: "e.g. Anjali Mehta"
				},
				message: {
					type: "textarea",
					label: "Testimonial",
					required: true,
					placeholder: "What did the patient say about their experience?"
				}
			}
		}
	},
	videoTestimonials: {
		type: "fieldlist",
		label: "Video testimonials",
		description: "Optionally upload short video testimonials from patients.",
		field: {
			type: "fieldset",
			label: "Video testimonial",
			fields: {
				patientName: {
					type: "text",
					label: "Patient name",
					required: true,
					placeholder: "e.g. Anjali Mehta"
				},
				video: {
					type: "file",
					label: "Testimonial video",
					required: true,
					accept: "video/*"
				}
			}
		}
	},
	credentials: {
		type: "fieldlist",
		label: "Certifications & Achievements",
		description: "Add your licenses, certifications or achievements.",
		field: {
			type: "fieldset",
			label: "Credential",
			fields: {
				title: {
					type: "text",
					label: "Achievement / certificate name",
					required: true,
					placeholder: "e.g. Advanced Osteopathy Certification"
				},
				description: {
					type: "textarea",
					label: "Description",
					placeholder: "A brief summary of what this certificate represents"
				},
				gpIssuer: {
					issuerName: {
						type: "text",
						label: "Issuer name",
						required: true,
						placeholder: "e.g. Osteopathy Council of India"
					},
					issuerUrl: {
						type: "text",
						label: "Issuer website",
						placeholder: "https://issuer.example.org",
						validator: isValidUrl
					}
				},
				gpValidity: {
					validFrom: { type: "date", label: "Issue date" },
					validUntil: { type: "date", label: "Expiration date (if any)" }
				},
				evidence: {
					type: "file",
					label: "Upload File (png, jpg, or pdf)",
					required: true,
					accept: ".png,.jpg,.jpeg,.pdf"
				},
				isPublic: {
					type: "checkbox",
					label: "Show it on public profile",
					defaultValue: true
				}
			}
		}
	},
	socialLinks: {
		type: "fieldlist",
		label: "Your Social & Online presence",
		description:
			"Add a link for each place patients can find you — a website, Instagram, whatever you actually keep up to date.",
		field: {
			type: "fieldset",
			label: "Social link",
			fields: {
				platform: {
					type: "select",
					label: "Platform",
					required: true,
					items: [
						{ label: "Website", value: "website" },
						{ label: "Instagram", value: "instagram" },
						{ label: "Facebook", value: "facebook" },
						{ label: "LinkedIn", value: "linkedin" },
						{ label: "YouTube", value: "youtube" },
						{ label: "X (Twitter)", value: "twitter" },
						{ label: "TikTok", value: "tiktok" }
					]
				},
				url: {
					type: "text",
					label: "Link",
					required: true,
					placeholder: "https://instagram.com/yourclinic",
					validator: isValidUrl
				}
			}
		}
	}
} as const satisfies FieldRecord;

export const onboardingSubmitSchema = defineForm({
	gp1: onboardingFields.gp1,
	email: onboardingFields.email,
	grp4: onboardingFields.grp4,
	address: {
		type: "fieldset",
		label: onboardingFields.address.label,
		fields: {
			street: onboardingFields.address.fields.street,
			country: onboardingFields.address.fields.country,
			state: onboardingFields.address.fields.state,
			city: onboardingFields.address.fields.city,
			postalCode: onboardingFields.address.fields.postalCode
		}
	},
	grp0: onboardingFields.grp0,
	grpWhatsapp: onboardingFields.grpWhatsapp,
	grp1: {
		yearsOfExperience: onboardingFields.grp1.yearsOfExperience
	},
	services: {
		type: "fieldlist",
		label: onboardingFields.services.label,
		field: {
			type: "fieldset",
			label: "Service",
			fields: {
				name: onboardingFields.services.field.fields.name,
				description: onboardingFields.services.field.fields.description
			}
		}
	}
} as const);

export type OnboardingFieldsPayload = FlattenInferFieldValue<typeof onboardingFields>;
export type OnboardingSubmitPayload =
	(typeof onboardingSubmitSchema)["~standard"]["types"]["output"];

export function toOnboardingSubmitPayload(
	data: OnboardingFieldsPayload
): OnboardingSubmitPayload {
	return {
		fullName: data.fullName,
		placeName: data.placeName,
		email: data.email,
		description: data.description,
		address: {
			street: data.address.street,
			country: data.address.country,
			state: data.address.state,
			city: data.address.city,
			postalCode: data.address.postalCode
		},
		supportPhone: data.supportPhone,
		supportEmail: data.supportEmail,
		whatsappNumber: data.whatsappNumber,
		yearsOfExperience: data.yearsOfExperience,
		services: Array.isArray(data.services)
			? data.services.map((service) => ({
				name: service.name,
				description: service.description
			}))
			: []
	};
}

import type { FieldRecord, FieldType } from "#/components/form/config";
import { fetchCities, fetchCountries, fetchStates } from "#/components/address-field/geo";
import { defineForm } from "#/components/form/schema";

export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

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

const timingField = {
	type: 'fieldset',
	fields: {
		gp: {
			startTime: {
				type: 'select',
				label: "Start Time",
				items: Array.from({ length: 5 }).flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`])).map(time => ({ label: time, value: time })),
				defaultValue: '7:00',
			},
			endTime: {
				type: 'select',
				label: "End Time",
				items: Array.from({ length: 10 }).flatMap((_, index) => ([`${index + 13}:00`, `${index + 13}:30`])).map(time => ({ label: time, value: time })),
				defaultValue: '17:00'
			}
		}
	},
} satisfies FieldType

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
	description: {
			type: "textarea",
			label: "Your Bio",
			placeholder:
				"A short professional bio — your background, approach and experience as an osteopath",
			description: "This is the bio patients will see when they view your profile.",
		maxLength: 2000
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
			type: "select",
			label: "Years of experience",
			required: true,
			defaultValue: "1",
			items: [
				{ label: 'less than 1 year', value: '1/2' },
				{ label: '1 year', value: '1' },
				{ label: '2 years', value: '2' },
				{ label: '3 years', value: '3' },
				{ label: '5 years', value: '5' },
				{ label: '10 years', value: '10' },
				{ label: '20 years', value: '20' },
			]
		},
		patientsTreated: {
			type: "select",
			label: "Number of patients treated till date",
			required: true,
			defaultValue: "500",
			items: [
				{ label: 'More than 100', value: '100' },
				{ label: 'More than 200', value: '200' },
				{ label: 'More than 500', value: '500' },
				{ label: 'More than 1,000', value: '1000' },
				{ label: 'More than 5,000', value: '5000' },
				{ label: 'More than 10,000', value: '10000' },
			]
		}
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
	availabilityMode: {
		type: "radio-group",
		label: "Availability setup",
		required: true,
		defaultValue: "simple",
		items: [
			{ label: "Simple: same hours on selected days", value: "simple" },
			{ label: "Detailed: weekday-wise schedule", value: "weekly" }
		]
	},
	simpleAvailability: {
		type: "fieldset",
		showIf: ["availabilityMode", "eq", "simple"],
		fields: {
			gp: {
				opensAt: {
					type: "select",
					label: "Opens at",
					required: true,
					defaultValue: "09:00",
					items: Array.from({ length: 12 })
						.flatMap((_, index) => ([`${index + 7}:00`, `${index + 7}:30`]))
						.map((time) => ({ label: time, value: time }))
				},
				closesAt: {
					type: "select",
					label: "Closes at",
					required: true,
					defaultValue: "18:00",
					items: Array.from({ length: 12 })
						.flatMap((_, index) => ([`${index + 13}:00`, `${index + 13}:30`]))
						.map((time) => ({ label: time, value: time }))
				},
			},
			workingDays: {
				type: "checkbox-group",
				label: "Working days",
				required: true,
				items: WEEK_DAYS.map((day) => ({ label: day, value: day.toLowerCase() }))
			}
		}
	},
	timezone: {
		type: 'select',
		label: 'TimeZone',
		items: () => {
			try {
				return Intl.supportedValuesOf('timeZone').map(timeZone => ({ value: timeZone, label: timeZone }))
			} catch {
				return [{ value: 'Asia/Kolkata', label: 'Asia/Kolkata' }, { value: 'UTC', label: 'UTC' }];
			}
		},
		defaultValue: () => {
			try {
				return Intl.DateTimeFormat().resolvedOptions().timeZone;
			} catch {
				return 'Asia/Kolkata';
			}
		}
	},
	weekly: {
		type: 'fieldset',
		label: "Weekly Availability",
		showIf: ["availabilityMode", "eq", "weekly"],
		fields: Object.fromEntries(WEEK_DAYS.map((week_day) => [week_day.toLowerCase(), {
			type: 'fieldlist',
			variant: 'enhanced',
			label: `${week_day} Hours`,
			field: timingField
		}]))
	},
	bufGr: {
		bufferBefore: {
			type: 'select',
			label: 'Buffer Before (min)',
			items: Array.from({ length: 4 }).map((_, index) => ({ label: `${(index + 0) * 15} minutes`, value: `${(index + 0) * 15}` })),
			defaultValue: '0'
		},
		bufferAfter: {
			type: 'select',
			label: 'Buffer After (min)',
			items: Array.from({ length: 4 }).map((_, index) => ({ label: `${(index + 0) * 15} minutes`, value: `${(index + 0) * 15}` })),
			defaultValue: '0'
		}
	},
	services: {
		type: "fieldlist",
		label: "Services offered",
		variant: 'enhanced',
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
				gro: {
					duration: {
						type: "select",
						label: "Duration",
						required: true,
						defaultValue: '45',
						items: Array.from({ length: 2 }).map((_, index) => ({ label: `${(index + 3) * 15} minutes`, value: `${(index + 3) * 15}` }))
					},
					currency: {
						type: "select",
						label: "Currency",
						required: true,
						items: () => {
							try {
								return Intl.supportedValuesOf('currency').map(curreny => ({ value: curreny, label: curreny }))
							} catch {
								return [{ value: 'Asia/Kolkata', label: 'Asia/Kolkata' }, { value: 'UTC', label: 'UTC' }];
							}
						},
						defaultValue: () => {
							try {
								return Intl.NumberFormat().resolvedOptions().currency ?? 'INR';
							} catch {
								return 'INR';
							}
						},
					},
					price: {
						type: "select",
						label: "Price",
						required: true,
						defaultValue: "3000",
						items: Array.from({ length: 17 }).map((_, index) => ({ label: `${(index + 4) * 500}`, value: `${(index + 4) * 500}` }))
					}
				}
			}
		}
	},
	testimonials: {
		type: "fieldlist",
		label: "Written testimonials",
		variant: 'enhanced',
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
		variant: 'enhanced',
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
		variant: 'enhanced',
		field: {
			type: "fieldset",
			label: "Social link",
			fields: {
				g: {
					platform: {
						type: "select",
						label: "Platform",
						required: true,
						defaultValue: 'website',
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
	}
} as const satisfies FieldRecord;

export const onboardingSchema = defineForm(onboardingFields);
export type OnboardingFieldsPayload =
	(typeof onboardingSchema)["~standard"]["types"]["output"];

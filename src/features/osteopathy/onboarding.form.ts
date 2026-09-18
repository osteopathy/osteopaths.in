import type { FieldRecord, FieldType } from "#/components/form/config";
import { fetchCities, fetchCountries, fetchStates } from "#/lib/geo";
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

const timingField = {
	type: 'fieldset',
	fields: {
		gp: {
			startTime: {
				type: 'time',
				label: "Start Time",
				required: true,
				slots: { from: "07:00", to: "11:30", interval: 30 },
				defaultValue: '07:00',
			},
			endTime: {
				type: 'time',
				label: "End Time",
				required: true,
				slots: { from: "13:00", to: "22:30", interval: 30 },
				defaultValue: '17:00'
			}
		}
	},
} satisfies FieldType

export const onboardingFields = {
	service: {
		type: "hidden",
		required: true,
	},
	photo: {
		type: "uploadthing-image",
		label: "Profile photo",
		description: "The photo patients will see on your profile.",
		required: true,
		endpoint: "photo",
		accept: "image/*",
		maxFiles: 1,
	},
	gp1: {
		fullName: {
			type: "text",
			label: "Full name",
			required: true,
			minLength: 2,
			placeholder: "e.g. Dr. Priya Sharma"
		},
		placeName: {
			type: "text",
			label: "Practice or clinic name (Optional)",
			placeholder: "e.g. Holistic Osteopathy Clinic",
			defaultValue: "",
		}
	},
	email: {
		type: "text",
		label: "Email address",
		required: true,
		placeholder: "you@example.com",
		description:
			"We'll send a magic link to this address if you ever want to edit your listing — it's kept private and won't be shown on your profile.",
		validator: isValidEmail
	},
	description: {
			type: "textarea",
			label: "Professional introduction",
			placeholder:
				"A short professional bio — your background, approach and experience as an osteopath",
			description: "A short introduction patients will see on your profile.",
		maxLength: 2000
	},
	careerStatus: {
		type: "native-select",
		label: "Current professional status",
		required: true,
		items: [
			{ value: "student", label: "I am currently studying osteopathy" },
			{ value: "solo_practice", label: "I am practicing solo" },
			{ value: "clinic_or_group", label: "I work as part of a clinic, group, or health firm" },
			{ value: "studying_and_practicing", label: "I am both studying and practicing osteopathy" },
		]
	},
	studentStage: {
		type: "native-select",
		label: "Stage of your osteopathy training",
		showIf: [["careerStatus", "eq", "student"], "or", ["careerStatus", "eq", "studying_and_practicing"]],
		items: [
			{ value: "entry_level", label: "Entry level" },
			{ value: "midway", label: "Midway through" },
			{ value: "final_year_internship", label: "Final year/internship" },
			{ value: "postgraduate_specialization", label: "Postgraduate/specialization" },
			{ value: "other", label: "Other" },
		]
	},
	professionalRole: {
		type: "native-select",
		label: "Professional role",
		required: true,
		items: [
			{ value: "practicing_osteopath", label: "Practicing osteopath" },
			{ value: "clinic_owner", label: "Clinic owner" },
			{ value: "multi_location_leader", label: "Leader of a multi-location clinic or group" },
			{ value: "student", label: "Osteopathy student" },
			{ value: "educator_trainer", label: "Educator or trainer" },
			{ value: "retired_osteopath", label: "Retired osteopath" },
			{ value: "other", label: "Other" },
		]
	},
	practiceContext: {
		type: "native-select",
		label: "Practice setting",
		showIf: [[["careerStatus", "eq", "solo_practice"], "or", ["careerStatus", "eq", "clinic_or_group"]], "or", ["careerStatus", "eq", "studying_and_practicing"]],
		items: [
			{ value: "solo_private_practice", label: "Solo private practice" },
			{ value: "single_location_clinic", label: "Single-location clinic with multiple practitioners" },
			{ value: "multi_location_clinic_group", label: "Multi-location clinic/group" },
			{ value: "shared_health_space", label: "Shared/co-working health space" },
			{ value: "hospital_medical_center", label: "Hospital/medical center" },
			{ value: "academic_research", label: "Academic or research institution" },
			{ value: "other", label: "Other" },
		]
	},
	practiceModel: {
		type: "radio-group",
		label: "Practice model",
		showIf: [[["careerStatus", "eq", "solo_practice"], "or", ["careerStatus", "eq", "clinic_or_group"]], "or", ["careerStatus", "eq", "studying_and_practicing"]],
		items: [
			{ value: "solo", label: "Solo" },
			{ value: "team", label: "As part of a team" },
			{ value: "both", label: "Both" },
		]
	},
	primarySpecialization: {
		type: "text",
		label: "Areas of practice",
		placeholder: "e.g. Sports injury, chronic pain, or women's health"
	},
	patientGroups: {
		type: "checkbox-group",
		label: "Patients you work with",
		items: [
			{ value: "infants_children", label: "Infants and children" },
			{ value: "teens", label: "Teens" },
			{ value: "adults", label: "Adults" },
			{ value: "pregnant_women", label: "Pregnant women" },
			{ value: "seniors", label: "Seniors" },
			{ value: "athletes", label: "Athletes" },
			{ value: "chronic_illness", label: "Chronic illness" },
			{ value: "rehabilitation", label: "Rehabilitation" },
			{ value: "wellness_focused", label: "Wellness-focused" },
			{ value: "first_time_users", label: "First-time osteopathy users" },
			{ value: "other", label: "Other" },
		]
	},
	address: {
		type: "fieldset",
		label: "Practice address",
		description: "The practice address patients will see on your profile.",
		fields: {
			street: {
				type: "text",
				label: "Street address",
				required: true,
				placeholder: "e.g. 2nd Floor, Wellness Plaza, MG Road"
			},
			grp: {
				country: {
					type: "native-select",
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
					type: "native-select",
					label: "State",
					required: true,
					dependsOn: ["address.country"],
					items: async ({ getValue }) => fetchStates(String(getValue("address.country") ?? "")),
					linked: () => [{ path: "address.city", value: "" }]
				},
			},
			grp2: {
				city: {
					type: "native-select",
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
			label: "Public contact phone",
			description: "The phone number patients can use to contact you.",
			required: true,
			placeholder: "+91 98765 43210"
		},
		supportEmail: {
			type: "text",
			label: "Public contact email",
			description: "The email address patients can use to contact you.",
			required: true,
			placeholder: "contact@yourosteopathy.com",
			validator: isValidEmail
		}
	},
	grpWhatsapp: {
		whatsappNumber: {
			type: "text",
			label: "WhatsApp number",
			description:
				"Receive patient appointment requests on WhatsApp. Leave empty to use your public contact phone.",
			placeholder: "+91 98765 43210"
		}
	},
	grp1: {
		yearsOfExperience: {
			type: "native-select",
			label: "Years in practice",
			required: true,
			defaultValue: "1",
			items: [
				{ label: 'less than 1 year', value: '0' },
				{ label: '1 year', value: '1' },
				{ label: '2 years', value: '2' },
				{ label: '3 years', value: '3' },
				{ label: '5 years', value: '5' },
				{ label: '10 years', value: '10' },
				{ label: '20 years', value: '20' },
			]
		},
		patientsTreated: {
			type: "native-select",
			label: "Approximate number of patients seen",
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
			label: "Appointment booking link (optional)",
			placeholder: "https://calendly.com/yourname",
			description:
				"Send patients to your existing appointment booking service.",
			validator: isValidUrl
		},
		googleMapLink: {
			type: "text",
			label: "Practice location on Google Maps (optional)",
			placeholder: "https://maps.google.com/?q=...",
			description:
				"Help patients find your practice easily.",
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
					type: "time",
					label: "Opens at",
					required: true,
					defaultValue: "09:00",
					slots: { from: "07:00", to: "18:30", interval: 30 },
				},
				closesAt: {
					type: "time",
					label: "Closes at",
					required: true,
					defaultValue: "18:00",
					slots: { from: "13:00", to: "23:30", interval: 30 },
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
		type: 'native-select',
		label: "Time zone",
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
			type: 'duration',
			label: 'Buffer Before (min)',
			defaultValue: 0,
			min: 0,
			max: 45,
			interval: 15,
		},
		bufferAfter: {
			type: 'duration',
			label: 'Buffer After (min)',
			defaultValue: 0,
			min: 0,
			max: 45,
			interval: 15,
		}
	},
	services: {
		type: "fieldlist",
		label: "Services you provide",
		description: "Tell patients what they can book with you.",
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
						type: "duration",
						label: "Duration",
						required: true,
						defaultValue: 45,
						min: 45,
						max: 60,
						interval: 15,
					},
					currency: {
						type: "native-select",
						label: "Currency",
						required: true,
						items: () => {
							try {
								return Intl.supportedValuesOf('currency').map(curreny => ({ value: curreny, label: curreny }))
							} catch {
								return [{ value: 'INR', label: 'INR' }, { value: 'USD', label: 'USD' }];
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
						type: "native-select",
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
		label: "Patient testimonials",
		variant: 'enhanced',
		description: "Share what patients say about their experience.",
		field: {
			type: "fieldset",
			label: "Testimonial",
			fields: {
				patientPhoto: {
					type: "uploadthing-image",
					label: "Patient's photo",
					endpoint: "photo",
					accept: "image/*",
					maxFiles: 1,
				},
				patientName: {
					type: "text",
					label: "Patient's name",
					required: true,
					placeholder: "e.g. Anjali Mehta"
				},
				message: {
					type: "textarea",
					label: "Patient's testimonial",
					required: true,
					placeholder: "What did the patient say about their experience?"
				}
			}
		}
	},
	videoTestimonials: {
		type: "fieldlist",
		label: "Video patient testimonials",
		variant: 'enhanced',
		description: "Optionally share short patient testimonial videos.",
		field: {
			type: "fieldset",
			label: "Video testimonial",
			fields: {
				patientName: {
					type: "text",
					label: "Patient's name",
					required: true,
					placeholder: "e.g. Anjali Mehta"
				},
				video: {
					type: "uploadthing-video",
					label: "Patient testimonial video",
					required: true,
					endpoint: "testimonialVideo",
					accept: "video/*",
					maxFiles: 1,
				}
			}
		}
	},
	credentials: {
		type: "fieldlist",
		label: "Qualifications & professional credentials",
		description: "Add your licenses, qualifications, and certifications.",
		field: {
			type: "fieldset",
			label: "Credential",
			fields: {
				title: {
					type: "text",
					label: "Qualification or credential name",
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
					type: "uploadthing-files",
					label: "Upload supporting documents (PNG, JPG, or PDF)",
					required: true,
					endpoint: "licenseDocuments",
					accept: "image/*,application/pdf",
					multiple: true,
					maxFiles: 5,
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
		label: "Online presence",
		description:
			"Help patients find you online.",
		variant: 'enhanced',
		field: {
			type: "fieldset",
			label: "Social link",
			fields: {
				g: {
					platform: {
						type: "native-select",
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

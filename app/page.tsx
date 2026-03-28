"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Sparkles, Home, Boxes, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { ServiceCard } from "@/components/booking/service-card";
import { TimeSlotPicker } from "@/components/booking/time-slot-picker";
import { cn } from "@/lib/utils";

const SERVICES = [
  {
    id: "quick",
    title: "Quick Clean",
    duration: "2–3 hrs",
    description: "Ideal for regular upkeep. We'll handle the essentials to keep your space fresh and tidy.",
    icon: <Sparkles className="size-6" />,
  },
  {
    id: "deep",
    title: "Deep Clean",
    duration: "5–7 hrs",
    description: "Full top-to-bottom refresh. Every corner, surface, and hidden spot thoroughly cleaned.",
    icon: <Boxes className="size-6" />,
  },
  {
    id: "move",
    title: "Move-in / Move-out",
    duration: "6–8 hrs",
    description: "Thorough handover clean. Perfect for preparing or leaving a property spotless.",
    icon: <Home className="size-6" />,
  },
] as const;

interface FormData {
  service: string;
  name: string;
  email: string;
  street: string;
  city: string;
  postcode: string;
  date: Date | null;
  timeSlot: string;
  notes: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  street?: string;
  city?: string;
  postcode?: string;
  date?: string;
  timeSlot?: string;
}

const INITIAL_FORM_DATA: FormData = {
  service: "",
  name: "",
  email: "",
  street: "",
  city: "",
  postcode: "",
  date: null,
  timeSlot: "",
  notes: "",
};

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const updateFormData = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: FormErrors = {};

    if (stepNumber === 2) {
      if (!formData.name.trim()) newErrors.name = "Name is required";
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Invalid email address";
      }
      if (!formData.street.trim()) newErrors.street = "Street address is required";
      if (!formData.city.trim()) newErrors.city = "City is required";
      if (!formData.postcode.trim()) newErrors.postcode = "Postcode is required";
      if (!formData.date) newErrors.date = "Please select a date";
      if (!formData.timeSlot) newErrors.timeSlot = "Please select a time slot";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: formData.service,
          name: formData.name,
          email: formData.email,
          street: formData.street,
          city: formData.city,
          postcode: formData.postcode,
          date: formData.date?.toISOString(),
          timeSlot: formData.timeSlot,
          notes: formData.notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit booking");
      }

      setStep(3);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedService = SERVICES.find((s) => s.id === formData.service);

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary">
              <Sparkles className="size-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">SparkleTeam</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex items-center justify-center size-8 rounded-full text-sm font-medium",
                    step >= s
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {step > s ? <CheckCircle2 className="size-4" /> : s}
                </div>
                <span
                  className={cn(
                    "text-sm font-medium hidden sm:block",
                    step >= s ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {s === 1 ? "Service" : s === 2 ? "Details" : "Confirm"}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((step - 1) / 2) * 100}%` }}
            />
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Choose your service</h1>
              <p className="text-muted-foreground">
                Select the type of cleaning that best fits your needs.
              </p>
            </div>

            <div className="grid gap-4">
              {SERVICES.map((service) => (
                <ServiceCard
                  key={service.id}
                  title={service.title}
                  duration={service.duration}
                  description={service.description}
                  icon={service.icon}
                  selected={formData.service === service.id}
                  onClick={() => updateFormData("service", service.id)}
                />
              ))}
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleNext}
                disabled={!formData.service}
                size="lg"
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Your details</h1>
              <p className="text-muted-foreground">
                Tell us where and when you need the cleaning.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="name">
                    Full name
                  </label>
                  <Input
                    id="name"
                    placeholder="Sarah Johnson"
                    value={formData.name}
                    onChange={(e) => updateFormData("name", e.target.value)}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && (
                    <p className="text-sm text-destructive">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="email">
                    Email address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="sarah@example.com"
                    value={formData.email}
                    onChange={(e) => updateFormData("email", e.target.value)}
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="street">
                  Street address
                </label>
                <Input
                  id="street"
                  placeholder="123 Main Street"
                  value={formData.street}
                  onChange={(e) => updateFormData("street", e.target.value)}
                  aria-invalid={!!errors.street}
                />
                {errors.street && (
                  <p className="text-sm text-destructive">{errors.street}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="city">
                    City
                  </label>
                  <Input
                    id="city"
                    placeholder="London"
                    value={formData.city}
                    onChange={(e) => updateFormData("city", e.target.value)}
                    aria-invalid={!!errors.city}
                  />
                  {errors.city && (
                    <p className="text-sm text-destructive">{errors.city}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="postcode">
                    Postcode
                  </label>
                  <Input
                    id="postcode"
                    placeholder="EC1A 1BB"
                    value={formData.postcode}
                    onChange={(e) => updateFormData("postcode", e.target.value)}
                    aria-invalid={!!errors.postcode}
                  />
                  {errors.postcode && (
                    <p className="text-sm text-destructive">{errors.postcode}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Preferred date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !formData.date && "text-muted-foreground"
                        )}
                      >
                        {formData.date ? format(formData.date, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.date ?? undefined}
                        onSelect={(date) => updateFormData("date", date ?? null)}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.date && (
                    <p className="text-sm text-destructive">{errors.date}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Preferred time</label>
                  <TimeSlotPicker
                    selected={formData.timeSlot}
                    onSelect={(slot) => updateFormData("timeSlot", slot)}
                  />
                  {errors.timeSlot && (
                    <p className="text-sm text-destructive">{errors.timeSlot}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="notes">
                  Additional notes{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </label>
                <Textarea
                  id="notes"
                  placeholder="Anything we should know? Pets, access codes, special instructions..."
                  value={formData.notes}
                  onChange={(e) => updateFormData("notes", e.target.value)}
                  rows={3}
                />
              </div>
            </div>

            {submitError && (
              <p className="text-sm text-destructive">{submitError}</p>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={handleBack} size="lg">
                <ArrowLeft className="size-4 mr-2" />
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} size="lg">
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Booking"
                )}
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center py-8">
              <div className="flex items-center justify-center size-16 rounded-full bg-green-100 mb-4 mx-auto">
                <CheckCircle2 className="size-8 text-green-600" />
              </div>
              <h1 className="text-2xl font-semibold mb-2">Booking Confirmed!</h1>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Thank you for choosing SparkleTeam. Check your email for confirmation details.{" "}
                {selectedService && (
                  <span>
                    We&apos;ll be in touch shortly to confirm your crew for the{" "}
                    <strong>{selectedService.title}</strong>.
                  </span>
                )}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-border p-6 space-y-4">
              <h2 className="font-semibold text-lg">Booking Summary</h2>
              
              <div className="grid gap-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">
                    {selectedService?.title} ({selectedService?.duration})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{formData.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <span className="font-medium text-right">
                    {formData.street}
                    <br />
                    {formData.city}, {formData.postcode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="font-medium">
                    {formData.date && format(formData.date, "PPP")}
                    <br />
                    {formData.timeSlot}
                  </span>
                </div>
                {formData.notes && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Notes</span>
                    <span className="font-medium text-right max-w-xs">
                      {formData.notes}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-center">
              <Button
                variant="outline"
                onClick={() => {
                  setStep(1);
                  setFormData(INITIAL_FORM_DATA);
                }}
              >
                Book Another Service
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Register() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    studioSize: "",
    contentFocus: "",
    signerTitle: ""
  });
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (canvasRef.current && step === 2) {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: "rgb(255, 255, 255)",
        penColor: "rgb(0, 0, 0)"
      });

      const resizeCanvas = () => {
        if (canvasRef.current && signaturePadRef.current) {
          const ratio = Math.max(window.devicePixelRatio || 1, 1);
          const canvas = canvasRef.current;
          canvas.width = canvas.offsetWidth * ratio;
          canvas.height = canvas.offsetHeight * ratio;
          canvas.getContext("2d")?.scale(ratio, ratio);
          signaturePadRef.current.clear();
        }
      };

      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);
      return () => window.removeEventListener("resize", resizeCanvas);
    }
  }, [step]);

  const registerMutation = trpc.studio.register.useMutation({
    onSuccess: () => {
      toast.success("Registration submitted successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit registration");
    }
  });

  const ndaMutation = trpc.nda.sign.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Registration and NDA completed successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to sign NDA");
    }
  });

  const handleStepOne = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.companyName || !formData.contactPerson || !formData.email || !formData.studioSize || !formData.contentFocus) {
      toast.error("Please fill in all required fields");
      return;
    }

    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.signerTitle) {
      toast.error("Please enter your title/position");
      return;
    }

    if (!agreed) {
      toast.error("Please agree to the NDA terms");
      return;
    }

    if (signaturePadRef.current?.isEmpty()) {
      toast.error("Please provide your signature");
      return;
    }

    const signatureData = signaturePadRef.current?.toDataURL();
    if (!signatureData) {
      toast.error("Failed to capture signature");
      return;
    }

    // First register the studio
    try {
      await registerMutation.mutateAsync({
        companyName: formData.companyName,
        contactPerson: formData.contactPerson,
        email: formData.email,
        studioSize: formData.studioSize,
        contentFocus: formData.contentFocus
      });

      // Then sign the NDA
      await ndaMutation.mutateAsync({
        companyName: formData.companyName,
        signerName: formData.contactPerson,
        signerTitle: formData.signerTitle,
        email: formData.email,
        signatureData
      });
    } catch (error) {
      // Error already handled by mutation callbacks
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClearSignature = () => {
    signaturePadRef.current?.clear();
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-purple-500/5 to-background flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="max-w-2xl border-2">
            <CardHeader className="text-center pb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4"
              >
                <CheckCircle2 className="w-12 h-12 text-primary" />
              </motion.div>
              <CardTitle className="text-3xl">Registration Complete!</CardTitle>
              <CardDescription className="text-lg mt-2">
                Welcome to the A7Astream beta program
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <p className="text-foreground/70">
                Thank you for registering <strong>{formData.companyName}</strong> and signing our NDA. 
                Our team will review your application and reach out to <strong>{formData.email}</strong> within 
                3-5 business days with detailed information about the platform and next steps.
              </p>
              <p className="text-foreground/70">
                As a potential founding partner, you'll receive exclusive access to our technical specifications, 
                roadmap, and partnership terms under the NDA you just signed.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link href="/">
                  <Button variant="outline" size="lg">
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-purple-500/5 to-background">
      {/* Header */}
      <div className="border-b border-border bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto px-6 py-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>

      {/* Form */}
      <div className="container mx-auto px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Join the Beta Program</h1>
            <p className="text-xl text-foreground/70">
              Register your studio and sign our NDA to become a founding partner
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 1 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                1
              </div>
              <div className={`w-20 h-1 ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 2 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                2
              </div>
            </div>
          </div>

          {/* Step 1: Studio Information */}
          {step === 1 && (
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Step 1: Studio Information</CardTitle>
                <CardDescription>
                  Tell us about your studio and content focus
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleStepOne} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      placeholder="Your studio or company name"
                      value={formData.companyName}
                      onChange={(e) => handleChange("companyName", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactPerson">Contact Person *</Label>
                    <Input
                      id="contactPerson"
                      placeholder="Full name of primary contact"
                      value={formData.contactPerson}
                      onChange={(e) => handleChange("contactPerson", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="contact@yourstudio.com"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="studioSize">Studio Size *</Label>
                    <Select value={formData.studioSize} onValueChange={(value) => handleChange("studioSize", value)}>
                      <SelectTrigger id="studioSize">
                        <SelectValue placeholder="Select studio size" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1-10">1-10 employees</SelectItem>
                        <SelectItem value="11-50">11-50 employees</SelectItem>
                        <SelectItem value="51-200">51-200 employees</SelectItem>
                        <SelectItem value="201-500">201-500 employees</SelectItem>
                        <SelectItem value="500+">500+ employees</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contentFocus">Content Focus *</Label>
                    <Textarea
                      id="contentFocus"
                      placeholder="Describe the type of content your studio produces (e.g., documentaries, educational content, entertainment series, etc.)"
                      value={formData.contentFocus}
                      onChange={(e) => handleChange("contentFocus", e.target.value)}
                      rows={4}
                      required
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full text-lg">
                    Continue to NDA
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 2: NDA Signing */}
          {step === 2 && (
            <div className="grid lg:grid-cols-2 gap-8">
              {/* NDA Document */}
              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Step 2: Sign NDA</CardTitle>
                  <CardDescription>
                    Review and sign our non-disclosure agreement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px] w-full rounded-md border p-4 mb-4">
                    <div className="space-y-4 text-sm">
                      <h3 className="font-bold text-base">MUTUAL NON-DISCLOSURE AGREEMENT</h3>
                      
                      <p>
                        This Mutual Non-Disclosure Agreement (the "Agreement") is entered into as of the date of signature 
                        by and between A7Astream ("Disclosing Party") and {formData.companyName} ("Receiving Party").
                      </p>

                      <div>
                        <h4 className="font-semibold mb-2">1. Definition of Confidential Information</h4>
                        <p className="text-foreground/70">
                          "Confidential Information" means all information disclosed by the Disclosing Party to the Receiving Party, 
                          including but not limited to: technical specifications, business plans, financial projections, product roadmaps, 
                          customer information, marketing strategies, and any other proprietary information related to A7Astream's 
                          streaming platform technology and business operations.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">2. Obligations of Receiving Party</h4>
                        <p className="text-foreground/70">
                          The Receiving Party agrees to: (a) hold all Confidential Information in strict confidence; 
                          (b) not disclose Confidential Information to any third parties without prior written consent; 
                          (c) use Confidential Information solely for the purpose of evaluating a potential business relationship 
                          with A7Astream; (d) protect Confidential Information with the same degree of care used to protect its own 
                          confidential information, but in no case less than reasonable care.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">3. Term and Termination</h4>
                        <p className="text-foreground/70">
                          This Agreement shall remain in effect for a period of three (3) years from the date of signature. 
                          The obligations of confidentiality shall survive termination of this Agreement for a period of five (5) years.
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">4. Governing Law</h4>
                        <p className="text-foreground/70">
                          This Agreement shall be governed by and construed in accordance with applicable laws.
                        </p>
                      </div>
                    </div>
                  </ScrollArea>

                  <div className="flex items-start space-x-3 bg-muted/50 p-4 rounded-lg">
                    <input
                      type="checkbox"
                      id="agree"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-1"
                    />
                    <label htmlFor="agree" className="text-sm text-foreground/70 cursor-pointer">
                      I have read, understood, and agree to the terms of this Non-Disclosure Agreement. 
                      I confirm that I have the authority to bind {formData.companyName} to these terms.
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Signature Section */}
              <div className="space-y-6">
                <Card className="border-2">
                  <CardHeader>
                    <CardTitle>Signer Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Company Name</Label>
                      <Input value={formData.companyName} disabled />
                    </div>

                    <div className="space-y-2">
                      <Label>Signer Name</Label>
                      <Input value={formData.contactPerson} disabled />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signerTitle">Your Title/Position *</Label>
                      <Input
                        id="signerTitle"
                        placeholder="e.g., CEO, CTO, Partner"
                        value={formData.signerTitle}
                        onChange={(e) => handleChange("signerTitle", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input value={formData.email} disabled />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardHeader>
                    <CardTitle>Digital Signature</CardTitle>
                    <CardDescription>
                      Sign below using your mouse or touchscreen
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-2 border-dashed border-border rounded-lg overflow-hidden bg-white">
                      <canvas
                        ref={canvasRef}
                        className="w-full touch-none"
                        style={{ height: "200px" }}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleClearSignature}
                      className="w-full"
                    >
                      <Trash2 className="mr-2 w-4 h-4" />
                      Clear Signature
                    </Button>
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Back
                  </Button>
                  <Button
                    onClick={handleFinalSubmit}
                    size="lg"
                    className="flex-1"
                    disabled={registerMutation.isPending || ndaMutation.isPending || !agreed}
                  >
                    {(registerMutation.isPending || ndaMutation.isPending) ? (
                      <>
                        <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Complete Registration"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

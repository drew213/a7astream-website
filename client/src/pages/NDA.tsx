import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import SignaturePad from "signature_pad";
import { Link } from "wouter";
import { toast } from "sonner";

export default function NDA() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signaturePadRef = useRef<SignaturePad | null>(null);
  const [formData, setFormData] = useState({
    companyName: "",
    signerName: "",
    signerTitle: "",
    email: ""
  });
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      signaturePadRef.current = new SignaturePad(canvasRef.current, {
        backgroundColor: "rgb(255, 255, 255)",
        penColor: "rgb(0, 0, 0)"
      });

      // Handle canvas resize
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
  }, []);

  const signMutation = trpc.nda.sign.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("NDA signed successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to sign NDA");
    }
  });

  const handleClearSignature = () => {
    signaturePadRef.current?.clear();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.companyName || !formData.signerName || !formData.signerTitle || !formData.email) {
      toast.error("Please fill in all required fields");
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

    signMutation.mutate({
      ...formData,
      signatureData
    });
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
              <CardTitle className="text-3xl">NDA Signed Successfully!</CardTitle>
              <CardDescription className="text-lg mt-2">
                Thank you for signing the non-disclosure agreement
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <p className="text-foreground/70">
                Your NDA has been recorded and our team will send detailed information about A7Astream 
                to <strong>{formData.email}</strong> within 24 hours.
              </p>
              <p className="text-foreground/70">
                This will include our full technical specifications, business model, roadmap, 
                and investment opportunities.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link href="/">
                  <Button variant="outline" size="lg">
                    <ArrowLeft className="mr-2 w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="lg">
                    Register for Beta Program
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
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Non-Disclosure Agreement</h1>
            <p className="text-xl text-foreground/70">
              Sign our NDA to access detailed information about A7Astream
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* NDA Document */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Agreement Terms</CardTitle>
                <CardDescription>
                  Please review the NDA terms carefully before signing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] w-full rounded-md border p-4">
                  <div className="space-y-4 text-sm">
                    <h3 className="font-bold text-base">MUTUAL NON-DISCLOSURE AGREEMENT</h3>
                    
                    <p>
                      This Mutual Non-Disclosure Agreement (the "Agreement") is entered into as of the date of signature 
                      by and between A7Astream ("Disclosing Party") and the undersigned party ("Receiving Party").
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
                      <h4 className="font-semibold mb-2">3. Exclusions</h4>
                      <p className="text-foreground/70">
                        Confidential Information does not include information that: (a) is or becomes publicly available through 
                        no breach of this Agreement; (b) was rightfully in the Receiving Party's possession prior to disclosure; 
                        (c) is independently developed by the Receiving Party without use of Confidential Information; 
                        (d) is rightfully received from a third party without breach of any confidentiality obligation.
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">4. Term and Termination</h4>
                      <p className="text-foreground/70">
                        This Agreement shall remain in effect for a period of three (3) years from the date of signature. 
                        The obligations of confidentiality shall survive termination of this Agreement for a period of five (5) years.
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">5. Return of Materials</h4>
                      <p className="text-foreground/70">
                        Upon request or termination of discussions, the Receiving Party shall promptly return or destroy all 
                        Confidential Information and certify such destruction in writing.
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">6. No License</h4>
                      <p className="text-foreground/70">
                        Nothing in this Agreement grants any license or right to the Receiving Party under any patent, copyright, 
                        trademark, or other intellectual property right.
                      </p>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">7. Governing Law</h4>
                      <p className="text-foreground/70">
                        This Agreement shall be governed by and construed in accordance with the laws of the jurisdiction 
                        in which A7Astream is incorporated, without regard to conflicts of law principles.
                      </p>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Signature Form */}
            <div className="space-y-6">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Signer Information</CardTitle>
                  <CardDescription>
                    Enter your details to sign the NDA
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input
                        id="companyName"
                        placeholder="Your company name"
                        value={formData.companyName}
                        onChange={(e) => handleChange("companyName", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signerName">Full Name *</Label>
                      <Input
                        id="signerName"
                        placeholder="Your full legal name"
                        value={formData.signerName}
                        onChange={(e) => handleChange("signerName", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signerTitle">Title/Position *</Label>
                      <Input
                        id="signerTitle"
                        placeholder="e.g., CEO, CTO, Partner"
                        value={formData.signerTitle}
                        onChange={(e) => handleChange("signerTitle", e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your.email@company.com"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        required
                      />
                    </div>
                  </form>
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

              <Card className="border-2 bg-muted/50">
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="agree"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-1"
                    />
                    <label htmlFor="agree" className="text-sm text-foreground/70 cursor-pointer">
                      I have read, understood, and agree to the terms of this Non-Disclosure Agreement. 
                      I confirm that I have the authority to bind my organization to these terms.
                    </label>
                  </div>
                </CardContent>
              </Card>

              <Button
                onClick={handleSubmit}
                size="lg"
                className="w-full text-lg"
                disabled={signMutation.isPending || !agreed}
              >
                {signMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                    Signing...
                  </>
                ) : (
                  "Sign NDA"
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

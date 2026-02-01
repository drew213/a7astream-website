import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const token = searchParams.get("token");
  
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  const verifyMutation = trpc.auth.verifyEmail.useMutation({
    onSuccess: (data) => {
      setSuccess(true);
      setMessage(data.message);
      setVerifying(false);
    },
    onError: (error) => {
      setSuccess(false);
      setMessage(error.message || "Verification failed");
      setVerifying(false);
    },
  });

  useEffect(() => {
    if (!token) {
      setSuccess(false);
      setMessage("Invalid verification link");
      setVerifying(false);
      return;
    }

    verifyMutation.mutate({ token });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="space-y-1">
            <div className="flex justify-center mb-4">
              <img src="/a7a-logo.png" alt="A7Astream" className="h-16" />
            </div>
            <CardTitle className="text-2xl text-center">Email Verification</CardTitle>
            <CardDescription className="text-center">
              {verifying ? "Verifying your email address..." : message}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            {verifying ? (
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
            ) : success ? (
              <>
                <CheckCircle2 className="h-16 w-16 text-green-500" />
                <p className="text-center text-muted-foreground">
                  Your email has been verified successfully. You can now log in to your account.
                </p>
                <Button
                  className="w-full"
                  onClick={() => setLocation("/login")}
                >
                  Go to Login
                </Button>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 text-red-500" />
                <p className="text-center text-muted-foreground">
                  {message}
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setLocation("/register")}
                >
                  Back to Registration
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

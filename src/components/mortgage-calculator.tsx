
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LandmarkIcon,
  HomeIcon,
  PercentIcon,
  CalendarDaysIcon,
  Loader2Icon,
  SparklesIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { getSuggestionsAction } from "@/lib/actions";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  principal: z.coerce
    .number({ invalid_type_error: "Please enter a valid number." })
    .positive({ message: "Principal must be positive." }),
  interestRate: z.coerce
    .number({ invalid_type_error: "Please enter a valid number." })
    .positive({ message: "Rate must be positive." })
    .max(100, { message: "An interest rate above 100% seems unlikely." }),
  loanTerm: z.coerce
    .number({ invalid_type_error: "Please enter a valid integer." })
    .positive({ message: "Term must be positive." })
    .int({ message: "Term must be a whole number of years." }),
});

type FormValues = z.infer<typeof formSchema>;

interface CalculationResult {
  monthlyPayment: number;
  suggestions: string;
}

export default function MortgageCalculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principal: 300000,
      interestRate: 6.5,
      loanTerm: 30,
    },
  });

  async function onSubmit(values: FormValues) {
    setIsLoading(true);
    setResult(null);

    try {
      const { principal, interestRate, loanTerm } = values;
      const monthlyInterestRate = (interestRate / 100) / 12;
      const numberOfPayments = loanTerm * 12;

      let monthlyPayment: number;

      if (monthlyInterestRate === 0) {
        monthlyPayment = principal / numberOfPayments;
      } else {
        monthlyPayment =
          (principal *
            monthlyInterestRate *
            Math.pow(1 + monthlyInterestRate, numberOfPayments)) /
          (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
      }

      if (isNaN(monthlyPayment) || !isFinite(monthlyPayment) || monthlyPayment < 0) {
        throw new Error(
          "Calculation resulted in an invalid amount. Please check your inputs."
        );
      }

      const aiResult = await getSuggestionsAction({
        principal,
        interestRate: interestRate / 100,
        loanTermYears: loanTerm,
        monthlyPayment: monthlyPayment,
      });

      setResult({
        monthlyPayment,
        suggestions: aiResult.suggestions,
      });
    } catch (error) {
      console.error("Error in onSubmit:", error);
      toast({
        variant: "destructive",
        title: "Oops! Something went wrong.",
        description:
          error instanceof Error
            ? error.message
            : "Could not complete the calculation. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-2xl animate-in fade-in-0 zoom-in-95">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0 rounded-lg bg-primary/10 p-3">
            <LandmarkIcon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-headline">
              Mortgage Minder
            </CardTitle>
            <CardDescription>
              Your simple, private mortgage calculator.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-6 text-sm text-muted-foreground">
          Enter your loan details below. We don't save or share your data, ever.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="principal"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Principal Loan Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <HomeIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="e.g., 300000"
                        className="pl-10"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interestRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Interest Rate (%)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <PercentIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="e.g., 6.5"
                        className="pl-10"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="loanTerm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Loan Term (Years)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <CalendarDaysIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="e.g., 30"
                        className="pl-10"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full !mt-6" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                  Calculating...
                </>
              ) : (
                "Calculate Payment"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>

      {result && (
        <CardFooter className="flex flex-col items-start gap-4 border-t pt-6 transition-all duration-500 ease-in-out animate-in fade-in-0 slide-in-from-bottom-5">
          <div className="w-full">
            <p className="text-sm text-muted-foreground">
              Estimated Monthly Payment
            </p>
            <p className="text-4xl font-bold text-primary">
              {formatCurrency(result.monthlyPayment)}
            </p>
          </div>

          <div className="w-full rounded-lg border border-green-200 bg-green-50/70 p-4 dark:border-green-900/50 dark:bg-green-900/20">
            <div className="mb-2 flex items-center gap-3">
              <SparklesIcon className="h-6 w-6 text-green-700 dark:text-accent" />
              <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">
                Optimization Tips
              </h3>
            </div>
            <p className="whitespace-pre-wrap text-sm text-green-700/80 dark:text-green-300/80">
              {result.suggestions}
            </p>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}

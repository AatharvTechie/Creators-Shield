"use client";
import { useState, useEffect } from "react";
import { FaCrown, FaGem, FaRocket, FaCheck, FaTimes, FaExclamationTriangle, FaCalendarAlt, FaClock, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { LoadingDialog } from "@/components/ui/loading-dialog";
import { SuccessDialog } from "@/components/ui/success-dialog";
import { ErrorDialog } from "@/components/ui/error-dialog";
import { cn } from "@/lib/utils";

const PLANS = [
	{
		id: "free",
		name: "Free Trial",
		price: 0,
		period: "3 days",
		disabled: false,
		duration: "3 Days",
		responseTime: "24-48h",
		features: [
			"1 YouTube Channel",
			"3 Videos monitoring",
			"5 Violation detections",
			"Advanced AI protection",
			"Real-time alerts",
			"Email templates",
			"Violation history",
			"Growth analytics",
			"Smart automation",
			"Privacy & Security"
		],
		highlight: "Perfect for testing all features"
	},
	{
		id: "monthly",
		name: "Monthly",
		price: 70,
		period: "per month",
		disabled: false,
		duration: "1 Month",
		responseTime: "7h",
		features: [
			"3 YouTube Channels",
			"50 Videos monitoring",
			"100 Violation detections",
			"10 DMCA requests",
			"Advanced AI protection",
			"Priority queue processing",
			"Real-time alerts",
			"Violation history",
			"Growth analytics",
			"Priority support"
		],
		highlight: "Most popular choice"
	},
	{
		id: "yearly",
		name: "Yearly",
		price: 500,
		period: "per year",
		disabled: false,
		duration: "1 Year",
		responseTime: "7h",
		features: [
			"10 YouTube Channels",
			"500 Videos monitoring",
			"1000 Violation detections",
			"100 DMCA requests",
			"Advanced AI protection",
			"Dedicated account manager",
			"Predictive analytics",
			"Custom integrations",
			"Team management",
			"Priority support"
		],
		highlight: "Best value for long-term"
	}
];

export default function PlansPage() {
	const [selectedPlan, setSelectedPlan] = useState("monthly");
	const [expandedFeatures, setExpandedFeatures] = useState<{ [key: string]: boolean }>({});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [user, setUser] = useState<any>(null);

	// Dialog states
	const [showLoadingDialog, setShowLoadingDialog] = useState(false);
	const [showSuccessDialog, setShowSuccessDialog] = useState(false);
	const [showErrorDialog, setShowErrorDialog] = useState(false);
	const [loadingMessage, setLoadingMessage] = useState("");
	const [successMessage, setSuccessMessage] = useState("");
	const [errorMessage, setErrorMessage] = useState("");

	useEffect(() => {
		// Get plan from URL parameters
		const urlParams = new URLSearchParams(window.location.search);
		const plan = urlParams.get('plan');
		if (plan && PLANS.find(p => p.id === plan)) {
			setSelectedPlan(plan);
		}
	}, []);

	useEffect(() => {
		async function fetchUser() {
			try {
				const token = localStorage.getItem("creator_jwt");
				if (!token) {
					setError("Please log in to proceed with payment");
					return;
				}

				const userEmail = localStorage.getItem('user_email');

				if (!userEmail) {
					setError("User email not found");
					return;
				}

				const res = await fetch(`/api/get-user?email=${encodeURIComponent(userEmail)}`, {
					headers: {
						'Authorization': `Bearer ${token}`,
						'Content-Type': 'application/json'
					}
				});
				const data = await res.json();
				console.log("get-user success data:", data);

				if (data._id) {
					// API returns user data directly
					setUser(data);
					console.log("User set successfully:", data.email);
				} else {
					console.error("get-user returned no user data:", data);
					setError("Please log in to proceed with payment");
				}
			} catch (error: any) {
				console.error("Error fetching user:", error);
				setError("Please log in to proceed with payment");
			}
		}

		// Add a small delay to ensure localStorage is updated after registration
		// Also retry a few times in case user just registered
		let retryCount = 0;
		const maxRetries = 3;

		const attemptFetchUser = () => {
			const token = localStorage.getItem("creator_jwt");
			const userEmail = localStorage.getItem('user_email');

			if (token && userEmail) {
				fetchUser();
			} else if (retryCount < maxRetries) {
				retryCount++;
				setTimeout(attemptFetchUser, 1000);
			} else {
				setError("Please log in to proceed with payment");
			}
		};

		const timer = setTimeout(attemptFetchUser, 1000);
		return () => clearTimeout(timer);
	}, []);

	// Check if user already has the selected plan
	const checkExistingPlan = (planId: string) => {
		if (!user) return false;

		const userPlan = user.plan;

		// If user has yearly plan, they can't upgrade further
		if (userPlan === "yearly") {
			return "yearly";
		}

		// If user has monthly plan, they can only upgrade to yearly
		if (userPlan === "monthly") {
			if (planId === "monthly") return "monthly";
			if (planId === "free") return "monthly"; // Can't downgrade to free
		}

		// If user has free plan, they can upgrade to monthly or yearly
		if (userPlan === "free") {
			if (planId === "free") return "free";
		}

		// If user has used free trial before (check freeTrialUsed field)
		if (user.freeTrialUsed && planId === "free") {
			return "free_used";
		}

		// If user currently has free plan and tries to activate free again
		if (userPlan === "free" && planId === "free") {
			return "free_active";
		}

		return false;
	};

	// Get appropriate message for existing plan
	const getExistingPlanMessage = (existingPlan: string) => {
		switch (existingPlan) {
			case "yearly":
				return "You already have the yearly plan activated. This is our highest tier plan.";
			case "monthly":
				return "You already have the monthly plan activated. Consider upgrading to yearly for better value.";
			case "free":
				return "You already have the free trial activated.";
			case "free_active":
				return "You already have the free trial activated. Please choose a paid plan to continue.";
			case "free_used":
				return "You have already used your free trial. Please choose a paid plan to continue.";
			default:
				return "This plan is already activated for your account.";
		}
	};

	// Get upgrade suggestion
	const getUpgradeSuggestion = (currentPlan: string) => {
		switch (currentPlan) {
			case "free":
				return "Try our monthly or yearly plans for full access.";
			case "monthly":
				return "Try our yearly plan for better value and savings.";
			case "yearly":
				return "You already have our highest tier plan.";
			case "free_active":
				return "Try our monthly or yearly plans for full access.";
			case "free_used":
				return "Try our monthly or yearly plans for full access.";
			default:
				return "Choose a plan that suits your needs.";
		}
	};

	const handlePayment = async () => {
		if (!user) {
			setError("Please log in to proceed with payment");
			return;
		}

		// Check if user already has this plan
		const existingPlan = checkExistingPlan(selectedPlan);
		if (existingPlan) {
			const message = getExistingPlanMessage(existingPlan);
			const suggestion = getUpgradeSuggestion(existingPlan);
			setErrorMessage(`${message} ${suggestion}`);
			setShowErrorDialog(true);
			return;
		}

		setLoading(true);
		setError("");

		// Show loading dialog
		setLoadingMessage(selectedPlan === "free" ? "Starting your free trial..." : "Processing your payment...");
		setShowLoadingDialog(true);

		try {
			const token = localStorage.getItem("creator_jwt");
			console.log('Creating subscription for plan:', selectedPlan, 'user:', user._id);

			const response = await fetch('/api/create-subscription', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				},
				body: JSON.stringify({
					planId: selectedPlan,
					userId: user._id,
				}),
			});

			const data = await response.json();
			console.log('Subscription response:', data);

			if (data.success || data.subscriptionId) {
				// Hide loading dialog
				setShowLoadingDialog(false);

				// For free plan, show success dialog directly
				if (selectedPlan === "free") {
					const successMsg = "Your free trial has been activated successfully!";
					setSuccessMessage(successMsg);
					setShowSuccessDialog(true);

					// Redirect to dashboard after 3 seconds
					setTimeout(() => {
						window.location.href = "/dashboard/overview";
					}, 3000);
				} else {
					// For paid plans (monthly/yearly), open Razorpay payment window
					if (typeof window !== 'undefined' && (window as any).Razorpay) {
						const options = {
							key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_YOUR_KEY_HERE',
							subscription_id: data.subscriptionId,
							name: 'CreatorShield',
							description: `${selectedPlan} Plan`,
							handler: function (response: any) {
								console.log('Payment successful:', response);
								// Show success dialog after payment
								const successMsg = "Your payment has been processed successfully!";
								setSuccessMessage(successMsg);
								setShowSuccessDialog(true);

								// Redirect to dashboard after 3 seconds
								setTimeout(() => {
									window.location.href = "/dashboard/overview";
								}, 3000);
							},
							prefill: {
								name: user.name,
								email: user.email,
							},
							theme: {
								color: '#3B82F6',
							},
						};

						console.log('Opening Razorpay with options:', options);
						const rzp = new (window as any).Razorpay(options);
						rzp.open();
					} else {
						console.error('Razorpay not loaded');
						setErrorMessage('Payment gateway not loaded. Please refresh the page and try again.');
						setShowErrorDialog(true);
					}
				}

			} else {
				// Hide loading dialog
				setShowLoadingDialog(false);
				setErrorMessage(data.error || 'Failed to create subscription');
				setShowErrorDialog(true);
			}
		} catch (error: any) {
			// Hide loading dialog
			setShowLoadingDialog(false);
			setErrorMessage(`Payment failed: ${error.message}`);
			setShowErrorDialog(true);
		} finally {
			setLoading(false);
		}
	};

	const handleLogin = () => {
		window.location.href = "/auth/login";
	};

	const toggleFeatures = (planId: string) => {
		setExpandedFeatures(prev => ({
			...prev,
			[planId]: !prev[planId]
		}));
	};

	const selectedPlanData = PLANS.find(plan => plan.id === selectedPlan);

	return (
		<div className="min-h-screen bg-[#0f172a] py-20 px-4">
			<div className="max-w-7xl mx-auto">
				{/* Header */}
				<div className="text-center mb-16 px-4">
					<h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
						Select the perfect <span className="text-blue-500">plan</span> for your growth
					</h1>
					<p className="text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
						Industry-leading content protection and analytics. Experience the full power of CreatorShield with our flexible licensing options.
					</p>
				</div>

				{/* Plans Selection */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 max-w-6xl mx-auto">
					{PLANS.map((plan) => (
						<div
							key={plan.id}
							className={cn(
								"relative flex flex-col rounded-[2rem] p-8 transition-all duration-500 cursor-pointer overflow-hidden border",
								selectedPlan === plan.id
									? "bg-[#1e293b] border-blue-500/50 shadow-[0_0_50px_-12px_rgba(59,130,246,0.25)] ring-1 ring-blue-500/30 scale-[1.02]"
									: "bg-[#1e293b]/40 border-white/5 hover:border-white/10"
							)}
							onClick={() => setSelectedPlan(plan.id)}
						>
							{/* Popular Badge */}
							{plan.id === "monthly" && (
								<div className="absolute top-4 right-4">
									<span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase">
										Recommended
									</span>
								</div>
							)}

							{/* Plan Header */}
							<div className="mb-8">
								<h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
								<div className="flex items-baseline gap-1 mt-4">
									<span className="text-5xl font-extrabold text-white tracking-tight">
										${plan.price}
									</span>
									<span className="text-gray-400 font-medium">
										{plan.price === 0 ? "/trial" : (plan.id === "yearly" ? "/year" : "/month")}
									</span>
								</div>
								<p className="text-sm text-gray-400 mt-4 leading-relaxed font-medium">
									{plan.highlight}
								</p>
							</div>

							{/* Stats Grid */}
							<div className="grid grid-cols-2 gap-3 mb-8">
								<div className="bg-white/5 rounded-2xl p-3 border border-white/5">
									<p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Duration</p>
									<p className="text-sm font-semibold text-white">{plan.duration}</p>
								</div>
								<div className="bg-white/5 rounded-2xl p-3 border border-white/5">
									<p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Support</p>
									<p className="text-sm font-semibold text-white">{plan.responseTime}</p>
								</div>
							</div>

							{/* Features List */}
							<div className="flex-1 space-y-4 mb-10">
								{plan.features.slice(0, 7).map((feature, index) => (
									<div key={index} className="flex items-start gap-3">
										<div className="mt-1 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
											<FaCheck className="text-blue-400 text-[8px]" />
										</div>
										<span className="text-sm text-gray-300 font-medium">{feature}</span>
									</div>
								))}

								{/* Expandable Features Toggle */}
								{plan.features.length > 7 && (
									<div className="space-y-4 pt-2">
										<div className={cn(
											"space-y-4 overflow-hidden transition-all duration-300",
											expandedFeatures[plan.id] ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
										)}>
											{plan.features.slice(7).map((feature, index) => (
												<div key={index + 7} className="flex items-start gap-3">
													<div className="mt-1 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0 border border-blue-500/20">
														<FaCheck className="text-blue-400 text-[8px]" />
													</div>
													<span className="text-sm text-gray-300 font-medium">{feature}</span>
												</div>
											))}
										</div>

										<button
											onClick={(e) => {
												e.stopPropagation();
												toggleFeatures(plan.id);
											}}
											className="flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest"
										>
											{expandedFeatures[plan.id] ? "Show less" : `View all features`}
										</button>
									</div>
								)}
							</div>

							{/* Action Button */}
							<button
								onClick={(e) => {
									e.stopPropagation();
									if (selectedPlan === plan.id) {
										handlePayment();
									} else {
										setSelectedPlan(plan.id);
									}
								}}
								className={cn(
									"w-full py-4 px-6 rounded-2xl font-bold transition-all duration-300 flex items-center justify-center gap-2",
									selectedPlan === plan.id
										? "bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500"
										: "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 hover:text-white"
								)}
							>
								{selectedPlan === plan.id
									? (plan.price === 0 ? "Start Free Trial" : "Proceed to Payment")
									: "Select Plan"
								}
							</button>
						</div>
					))}
				</div>

				{/* Error Display */}
				{error && (
					<div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
						<div className="flex items-center justify-between">
							<div className="flex items-center">
								<FaExclamationTriangle className="text-red-400 mr-3" />
								<span className="text-red-200">{error}</span>
							</div>
							{error.includes("Please log in") && (
								<button
									onClick={handleLogin}
									className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-200"
								>
									Login
								</button>
							)}
						</div>
					</div>
				)}

				{/* Dialogs */}
				<LoadingDialog
					isOpen={showLoadingDialog}
					message={loadingMessage}
				/>

				<SuccessDialog
					isOpen={showSuccessDialog}
					message={successMessage}
				/>

				<ErrorDialog
					isOpen={showErrorDialog}
					message={errorMessage}
					onClose={() => setShowErrorDialog(false)}
				/>
			</div>
		</div>
	);
}

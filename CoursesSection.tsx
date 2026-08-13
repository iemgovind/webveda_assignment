import { useState, useEffect } from "react"
import { addPropertyControls, ControlType } from "framer"

// Hook to detect screen size for responsive design
function useWindowSize() {
    const [windowSize, setWindowSize] = useState({
        width: typeof window !== "undefined" ? window.innerWidth : 1200,
    })

    useEffect(() => {
        function handleResize() {
            setWindowSize({
                width: window.innerWidth,
            })
        }

        window.addEventListener("resize", handleResize)
        handleResize()
        return () => window.removeEventListener("resize", handleResize)
    }, [])

    return windowSize
}

// TypeScript interfaces for API responses
interface Course {
    courseName: string
    courseCode: string
    description: string
    mainCategory: string
    shortCourse: string
    courseType: string
    pricePaise: number
    priceUsdCents: number
    mangoId: string
    refundable: boolean
}

interface CountryResponse {
    country_code: "IN" | "US"
}

// Property controls interface
interface CoursesSectionProps {
    gridSpacing?: number
    cardBorderRadius?: number
}

export default function CoursesSection({
    gridSpacing = 16,
    cardBorderRadius = 8,
}: CoursesSectionProps) {
    // Screen size for responsive design
    const { width } = useWindowSize()

    // Determine columns based on screen size
    const getColumns = () => {
        if (width <= 480) return 1 // Mobile
        if (width <= 768) return 2 // Tablet
        return 3 // Desktop
    }

    // State management
    const [courses, setCourses] = useState<Course[]>([])
    const [countryCode, setCountryCode] = useState<"IN" | "US">("IN")
    const [loadingCourses, setLoadingCourses] = useState(true)
    const [loadingCountry, setLoadingCountry] = useState(true)
    const [coursesError, setCoursesError] = useState<string | null>(null)
    const [countryError, setCountryError] = useState<string | null>(null)

    // API base URL
    const BASE_URL = "https://syncsphere-hiv6.onrender.com"

    // Fetch country code
    useEffect(() => {
        const fetchCountryCode = async () => {
            try {
                setLoadingCountry(true)
                const response = await fetch(
                    `${BASE_URL}/assignment/country-code`
                )

                if (!response.ok) {
                    throw new Error(`Country API failed: ${response.status}`)
                }

                const data: CountryResponse = await response.json()
                setCountryCode(data.country_code)
                setCountryError(null)
            } catch (error) {
                console.error("Error fetching country code:", error)
                setCountryError(
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch country code"
                )
                // Default to IN if country code fails
                setCountryCode("IN")
            } finally {
                setLoadingCountry(false)
            }
        }

        fetchCountryCode()
    }, [])

    // Fetch courses data
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                setLoadingCourses(true)
                const response = await fetch(
                    `${BASE_URL}/assignment/course-data`
                )

                if (!response.ok) {
                    throw new Error(`Courses API failed: ${response.status}`)
                }

                const data: Course[] = await response.json()
                setCourses(data)
                setCoursesError(null)
            } catch (error) {
                console.error("Error fetching courses:", error)
                setCoursesError(
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch courses"
                )
                setCourses([])
            } finally {
                setLoadingCourses(false)
            }
        }

        fetchCourses()
    }, [])

    // Currency formatting function
    const formatPrice = (course: Course) => {
        if (countryCode === "IN") {
            // Convert paise to rupees (199900 paise = ₹1,999)
            const rupees = course.pricePaise / 100
            return new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0,
            }).format(rupees)
        } else {
            // Convert cents to dollars (3999 cents = $39.99)
            const dollars = course.priceUsdCents / 100
            return new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(dollars)
        }
    }

    // Render loading state
    if (loadingCourses || loadingCountry) {
        return (
            <div
                style={{
                    padding: width <= 480 ? "24px 16px" : "40px 20px",
                    textAlign: "center",
                    color: "#666",
                }}
            >
                <div>Loading courses...</div>
            </div>
        )
    }

    // Render error state
    if (coursesError) {
        return (
            <div
                style={{
                    padding: width <= 480 ? "24px 16px" : "40px 20px",
                    textAlign: "center",
                    color: "#e53e3e",
                }}
            >
                <div
                    style={{
                        fontSize: width <= 480 ? "16px" : "18px",
                        marginBottom: "16px",
                    }}
                >
                    Unable to load courses
                </div>
                <div
                    style={{
                        fontSize: width <= 480 ? "13px" : "14px",
                        color: "#666",
                    }}
                >
                    {coursesError}
                </div>
            </div>
        )
    }

    // Render empty state
    if (courses.length === 0) {
        return (
            <div
                style={{
                    padding: width <= 480 ? "24px 16px" : "40px 20px",
                    textAlign: "center",
                    color: "#666",
                }}
            >
                <div>No courses available at the moment</div>
            </div>
        )
    }

    // Render working state - course grid
    return (
        <div
            style={{
                padding: width <= 480 ? "24px 16px" : "40px 20px",
                maxWidth: "1200px",
                margin: "0 auto",
            }}
        >
            <h2
                style={{
                    fontSize: width <= 480 ? "24px" : "32px",
                    marginBottom: width <= 480 ? "24px" : "32px",
                    textAlign: "center",
                    color: "#2d3748",
                }}
            >
                Featured Courses
            </h2>

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${getColumns()}, 1fr)`,
                    gap: `${gridSpacing}px`,
                }}
            >
                {courses.map((course) => (
                    <div
                        key={course.mangoId}
                        style={{
                            border: "1px solid #e2e8f0",
                            borderRadius: `${cardBorderRadius}px`,
                            padding: width <= 480 ? "16px" : "24px",
                            backgroundColor: "#ffffff",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                            transition: "transform 0.2s, box-shadow 0.2s",
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-4px)"
                            e.currentTarget.style.boxShadow =
                                "0 4px 12px rgba(0,0,0,0.15)"
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)"
                            e.currentTarget.style.boxShadow =
                                "0 2px 4px rgba(0,0,0,0.1)"
                        }}
                    >
                        {/* Course Category */}
                        <div
                            style={{
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#4299e1",
                                textTransform: "uppercase",
                                marginBottom: "8px",
                            }}
                        >
                            {course.mainCategory}
                        </div>

                        {/* Course Name */}
                        <h3
                            style={{
                                fontSize: width <= 480 ? "16px" : "18px",
                                fontWeight: "600",
                                color: "#2d3748",
                                marginBottom: "8px",
                                lineHeight: "1.4",
                            }}
                        >
                            {course.courseName}
                        </h3>

                        {/* Description - truncated to 2 lines */}
                        <p
                            style={{
                                fontSize: width <= 480 ? "13px" : "14px",
                                color: "#718096",
                                marginBottom: "16px",
                                lineHeight: "1.5",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                            }}
                        >
                            {course.description}
                        </p>

                        {/* Price */}
                        <div
                            style={{
                                fontSize: width <= 480 ? "20px" : "24px",
                                fontWeight: "700",
                                color: "#2d3748",
                                marginBottom: "12px",
                            }}
                        >
                            {formatPrice(course)}
                        </div>

                        {/* Refundable Badge */}
                        {course.refundable && (
                            <div
                                style={{
                                    display: "inline-block",
                                    backgroundColor: "#48bb78",
                                    color: "white",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    padding: "4px 8px",
                                    borderRadius: "4px",
                                }}
                            >
                                Refundable
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}
addPropertyControls(CoursesSection, {
    gridSpacing: {
        type: ControlType.Number,
        title: "Grid Spacing",
        defaultValue: 16,
        min: 0,
        max: 64,
        step: 1,
        displayStepper: true,
    },
    cardBorderRadius: {
        type: ControlType.Number,
        title: "Card Border Radius",
        defaultValue: 8,
        min: 0,
        max: 32,
        step: 1,
        displayStepper: true,
    },
})

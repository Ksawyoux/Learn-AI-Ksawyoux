import { RobotWorkshop } from "@/components/robot/RobotWorkshop"
import { buildRobotCourse } from "@/lib/robot/course"

export const metadata = {
  title: "Your robot — Learn It",
  description:
    "Name and build a robot companion that earns new forms and parts as you explore the curriculum.",
}

export default function RobotPage() {
  const course = buildRobotCourse()

  return (
    <main className="curriculum robot-page">
      <header className="curriculum-head">
        <h1 className="curriculum-title">Your robot</h1>
        <p className="section-lede">
          Make a companion your own. Explore every lesson in a region to earn a new form and three
          parts. Your robot stays in this browser, and every lesson stays open.
        </p>
      </header>

      <RobotWorkshop course={course} />
    </main>
  )
}

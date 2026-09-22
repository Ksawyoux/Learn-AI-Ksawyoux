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
          A companion that grows as you explore. Finish a region and it earns a new form and three
          parts to choose from. It is saved in this browser and never locks a lesson.
        </p>
      </header>

      <RobotWorkshop course={course} />
    </main>
  )
}

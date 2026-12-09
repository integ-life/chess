import PatternCoursePage from '../components/PatternCoursePage'
import { mateExamples, mateLessons, mateTransferExamples } from '../course/mates'

export default function MatesCoursePage() {
  return <PatternCoursePage
    lessons={mateLessons}
    examples={mateExamples}
    transferExamples={mateTransferExamples}
    stageNumber={2}
    stageTitle={{ zh: '基本杀法', en: 'Basic checkmates' }}
    heroTitle={{ zh: '先认出图形，再一步步将死', en: 'Recognise the pattern, then mate move by move' }}
    heroCopy={{ zh: '每课先讲杀法的结构，再在棋盘上找出进攻方的每一步，最后换一个新局面检验你是否真的认得它。', en: 'Each lesson explains how the mate is built, has you find every attacking move on the board, and then tests you on a new position.' }}
  />
}

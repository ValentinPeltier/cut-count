'use client'
import type { FullStudy } from '@/db/study'
import SimplifiedStudyPostsPage from '@/environments/simplified/study/SimplifiedStudyPostsPage'
import { StudyRole, SubPost } from '@/generated/prisma/enums'
import Block from '@/lib/components/base/Block'
import GlossaryModal from '@/lib/components/modals/GlossaryModal'
import { Post } from '@/lib/utils/charts'
import { customRich } from '@/lib/utils/customRich'
import { CircularProgress } from '@mui/material'
import { UserSession } from 'next-auth'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { studyBreadcrumbLinks } from '../breadcrumbs/studyBreadcrumbLinks'
import Breadcrumbs from '../breadcrumbs/Breadcrumbs'
import StudyPostsCard from '../study/card/StudyPostsCard'
import useStudySite from '../study/site/useStudySite'
import styles from './StudyPostsPage.module.css'

interface Props {
  post: Post
  currentSubPost: SubPost | undefined
  study: FullStudy
  userRole: StudyRole
  user: UserSession
}

const StudyPostsPageContainer = ({ post, currentSubPost, study }: Props) => {
  const tNavigation = useTranslations('navigation')
  const tPost = useTranslations('emissionFactors.post')
  const { siteId, studySiteId, setSite } = useStudySite(study)
  const [glossary, setGlossary] = useState('')

  const glossaryDescription = useMemo(() => {
    if (!glossary) {
      return ''
    }

    const textForGlossary = tPost.has(`glossaryDescription.${glossary}`)
      ? `glossaryDescription.${glossary}`
      : `glossaryDescription.${glossary}`

    return customRich(tPost, textForGlossary, {
      link: (children) => (
        <Link className={styles.link} href={tPost(`${textForGlossary}Link`)} target="_blank" rel="noreferrer noopener">
          {children}
        </Link>
      ),
    })
  }, [glossary, tPost])

  if (!siteId) {
    return <CircularProgress />
  }

  return (
    <>
      <Breadcrumbs
        current={tPost(post)}
        links={studyBreadcrumbLinks(study, {
          home: tNavigation('home'),
          organizations: tNavigation('organizations'),
        })}
      />
      <Block>
        <StudyPostsCard
          study={study}
          post={post}
          studySite={siteId}
          setSite={setSite}
          setGlossary={setGlossary}
          simplified
        />
      </Block>
      <SimplifiedStudyPostsPage currentSubPost={currentSubPost} post={post} study={study} studySiteId={studySiteId} />
      {glossary && (
        <GlossaryModal glossary={glossary} label="post-glossary" t={tPost} onClose={() => setGlossary('')}>
          <p>{glossaryDescription}</p>
        </GlossaryModal>
      )}
    </>
  )
}

export default StudyPostsPageContainer

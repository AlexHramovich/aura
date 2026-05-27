// USER ZONE — section + global registry for this project.

import { defineConfig } from '@agntcms/next/config'

import { Hero } from './sections/Hero'
import { SubHero } from './sections/SubHero'
import { LogoStrip } from './sections/LogoStrip'
import { FeatureGrid } from './sections/FeatureGrid'
import { CaseHighlight } from './sections/CaseHighlight'
import { ProductModule } from './sections/ProductModule'
import { ConnectorWall } from './sections/ConnectorWall'
import { SpecsStrip } from './sections/SpecsStrip'
import { CaseStudyGrid } from './sections/CaseStudyGrid'
import { PressQuotes } from './sections/PressQuotes'
import { PricingTiers } from './sections/PricingTiers'
import { CompareTable } from './sections/CompareTable'
import { AddOns } from './sections/AddOns'
import { FaqSection } from './sections/FaqSection'
import { CtaBanner } from './sections/CtaBanner'
import { SiteHeader } from './sections/SiteHeader'
import { SiteFooter } from './sections/SiteFooter'
import { SiteMeta } from './sections/SiteMeta'

export default defineConfig({
  sections: [
    Hero,
    SubHero,
    LogoStrip,
    FeatureGrid,
    CaseHighlight,
    ProductModule,
    ConnectorWall,
    SpecsStrip,
    CaseStudyGrid,
    PressQuotes,
    PricingTiers,
    CompareTable,
    AddOns,
    FaqSection,
    CtaBanner,
    SiteHeader,
    SiteFooter,
    SiteMeta,
  ],
})

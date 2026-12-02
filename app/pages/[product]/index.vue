<template>
    <div>
      <SectionsProductHeroRadar v-if="route.params.product === 'radar'" :product="route.params.product" :hero="data[0].hero" :textColor="textColor" :stats="data[0].stats"/>
      <SectionsProductHero v-else :product="route.params.product" :hero="data[0].hero" :textColor="textColor"/>
      <SectionsProductStats v-if="data[0].stats && route.params.product !== 'radar'" :stats="data[0].stats" />
      <SectionsProductProblem :problem="data[0].problem"/>
      <SectionsProductSection3 v-if="data[0].useCases?.heading?.length && data[0].useCases?.useCaseGroup?.length" :useCases="data[0].useCases"></SectionsProductSection3>
      <SectionsProductBenefits :benefits="data[0].benefits"/>
      <SectionsProductUseCases v-if="data[0].useCases?.heading?.length && data[0].useCases?.useCaseGroup?.length" :useCases="data[0].useCases"/>
      <SectionsProductWorkflow v-if="data[0].workflow" :workflow="data[0].workflow"/>
      <SectionsProductSuite :suite="data[0].fullSuite"/> <!-- la suite completa -->
      <SectionsProductEnterprise :enterprise="data[0].enterprise"/>
      <SectionsProductCustomers :customers="data[0].customers"/>
      <SectionsProductTestimonials :testimonials="data[0].testimonials"/>
      <SectionsProductWaitlist v-if="data[0].hero?.soon"/>
      <SectionsProductCallToAction v-else :message="data[0].callToAction"/>
    </div>
</template>

<script setup>
import { useMainStore } from '../../../stores/mainStore';
import { pageQuery } from '../../../queries/contentQueries'

const route = useRoute();
const { locale } = useI18n()
const mainStore = useMainStore()
const headerColor = !["legal", "broker","explorer","valuation","management","maintenance","estate-leads","radar"].includes(route.params.product) ? 'navbar-dark' : 'navbar-light'
const textColor = ["legal", "broker","explorer","valuation","management","maintenance","estate-leads","radar"].includes(route.params.product) ? 'color--white' : 'color--dark'
useBodyClass().value = `${headerColor} scheme-residelia`


const data = await useSanityData({
  query: pageQuery,
  notFoundIfEmpty: true,
  params: {
      slug: route.path.startsWith(`/${locale.value}/`) ? route.path.slice(`/${locale.value}`.length) || '/' : route.path,
      // slug: route.params.product,
      language: locale.value
  }
})
const setI18nParams = useSetI18nParams()
setI18nParams({
  en: { product: data[0].slug.find(t => t._key === 'en').value.current.split('/').filter(Boolean).pop() },
  es: { product: data[0].slug.find(t => t._key === 'es').value.current.split('/').filter(Boolean).pop() }
})

// console.log(
//     "%cStop!",
//     "color:red;font-family:system-ui;font-size:4rem;-webkit-text-stroke: 1px black;font-weight:bold"
// );
// console.log(route)
// console.log(locale.value)
// console.log(data)

definePageMeta({ layout: 'default' })
useHead({
  title: `${data[0].title.find(l => l._key === locale.value).value}`,
  description: `${data[0].description.find(l => l._key === locale.value).value}`,
})
useServerSeoMeta({
  title: `${data[0].title.find(l => l._key === locale.value).value}`,
  ogTitle: `${data[0].title.find(l => l._key === locale.value).value}`,
  description: `${data[0].description.find(l => l._key === locale.value).value}`,
  ogDescription: `${data[0].description.find(l => l._key === locale.value).value}`,
  ogImage: `${data[0]?.hero?.image}`,
  twitterCard: 'summary_large_image',
})

// // Schema.org
// defineWebPage({
//   // will resolve to ISO 8601 format
//   '@type': 'WebPage',
//   url: `${process.env.BASE_URL}/${route.fullPath}`,
//   name: `${data[0].title.find(l => l._key === locale.value).value}`,
//   description: `${data[0].description.find(l => l._key === locale.value).value}`,
//   image: `${data[0]?.hero?.image}`,
//   datePublished: new Date(data[0].createdAt).toISOString(),
//   dateModified: new Date(data[0].updatedAt).toISOString(),
// });

// tracking
const { trackPage } = useTracking();
const trackPageView = () => {
  trackPage('Page View', {
    title: `${data[0].title.find(l => l._key === locale.value).value}`,
    path: route.fullPath,
    referralURL: document.referrer
  })
};

// Detecta cambios en la ruta y envía evento `page`
onMounted(trackPageView);
watch(() => route.fullPath, trackPageView);
</script>

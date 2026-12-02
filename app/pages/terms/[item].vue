<template>
    <div>
        <SectionsTermsText :content="data[0]"/>

    </div>
</template>

<script setup>
defineI18nRoute({
    paths: {
        en: '/terms/[item]',
        es: '/terminos/[item]'
    }
})

import { pageQuery } from '../../../queries/contentQueries';
import { useMainStore } from "../../../stores/mainStore";


const route = useRoute();
const { locale } = useI18n()
const mainStore = useMainStore()

const data = await useSanityData({
    query: pageQuery,
    notFoundIfEmpty: true,
    params: {
      slug: route.path.startsWith(`/${locale.value}`) ? route.path.slice(`/${locale.value}`.length) || '/' : route.path,
      // slug: route.params.item,
      language: locale.value
    }
})

const setI18nParams = useSetI18nParams()
setI18nParams({
  en: { item: data[0].slug.find(t => t._key === 'en').value.current.split('/').filter(Boolean).pop() },
  es: { item: data[0].slug.find(t => t._key === 'es').value.current.split('/').filter(Boolean).pop() }
})

// console.log(
//     "%cStop!",
//     "color:red;font-family:system-ui;font-size:4rem;-webkit-text-stroke: 1px black;font-weight:bold"
// );
// console.log(route)
// console.log(locale)
// console.log(data)

definePageMeta({ bodyClass: 'navbar-dark scheme-residelia' })
useHead({
  title: `${data[0].title.find(l => l._key === locale._value).value}`,
  description: `${data[0].description.find(l => l._key === locale._value).value}`,
})
useServerSeoMeta({
  title: `${data[0].title.find(l => l._key === locale.value).value}`,
  ogTitle: `${data[0].title.find(l => l._key === locale.value).value}`,
  description: `${data[0].description.find(l => l._key === locale.value).value}`,
  ogDescription: `${data[0].description.find(l => l._key === locale.value).value}`,
  ogImage: `${data[0]?.hero?.image}`,
  twitterCard: 'summary_large_image',
})

// tracking
const { trackPage } = useTracking();
const trackPageView = () => {
  trackPage('Page View', {
    title: `${data[0].title.find(l => l._key === locale._value).value}`,
    path: route.fullPath,
  })
};

// Detecta cambios en la ruta y envía evento `page`
onMounted(trackPageView);
watch(() => route.fullPath, trackPageView);

</script>
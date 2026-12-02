<template>
    <div>
        <SectionsProjectDetailsSection1 />
        <SectionsProjectDetailsSection2 />
    </div>
</template>

<script setup>
defineI18nRoute({
    paths: {
        en: '/success-cases/[case]',
        es: '/casos-de-exito/[case]'
    }
})

import { pageQuery } from '../../../queries/contentQueries';
import { useMainStore } from '../../../stores/mainStore';

const route = useRoute();
const { locale } = useI18n()
const mainStore = useMainStore()

const data = await useSanityData({
    query: pageQuery,
    notFoundIfEmpty: true,
    params: {
        slug: route.path.startsWith(`/${locale.value}`) ? route.path.slice(`/${locale.value}`.length) || '/' : route.path,
        language: locale.value
    }
})

definePageMeta({ bodyClass: 'navbar-dark' })
useHead({
    title: `${data[0].title.find(l => l._key === locale._value).value}`,
    description: `${data[0].description.find(l => l._key === locale._value).value}`,
});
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

<script lang="ts">
  import { photoUpload } from '../../../config/order';
  import { compress, PhotoError } from '../image';
  import type { Translate } from '../strings';

  export interface Photo {
    file: File;
    url: string;
  }
  let {
    photos = $bindable(),
    busy = $bindable(),
    t,
  }: { photos: Photo[]; busy: boolean; t: Translate } = $props();

  let message = $state('');

  async function add(input: HTMLInputElement) {
    const chosen = [...(input.files ?? [])].slice(0, photoUpload.maxFiles - photos.length);
    input.value = '';
    message = '';
    busy = true;
    for (const file of chosen) {
      try {
        const small = await compress(file);
        photos = [...photos, { file: small, url: URL.createObjectURL(small) }];
      } catch (error) {
        const reason = error instanceof PhotoError ? error.reason : 'unreadable';
        message = t(`photos.${reason}`);
      }
    }
    busy = false;
  }

  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    photos = photos.filter((p) => p !== photo);
  }
</script>

<div class="space-y-4">
  <p id="photos-help">
    {t('order.event.photo')} <span class="text-taupe">({t('form.optional')})</span>.
    {t('photos.help')}
  </p>
  {#if photos.length < photoUpload.maxFiles}
    <label class="choice">
      <input
        type="file"
        name="inspiration"
        accept={photoUpload.accept}
        multiple
        aria-describedby="photos-help"
        onchange={(event) => add(event.currentTarget)}
      />
      <span>{t('photos.add')}</span>
    </label>
  {/if}
  <p aria-live="polite" class="error">{busy ? t('photos.working') : message}</p>
  <ul class="flex gap-4">
    {#each photos as photo (photo.url)}
      <li class="w-32">
        <img src={photo.url} alt={photo.file.name} class="aspect-square w-full object-cover" />
        <button type="button" class="link-button" onclick={() => remove(photo)}>
          <span aria-hidden="true">{t('photos.remove', { name: '' })}</span>
          <span class="sr-only">{t('photos.remove', { name: photo.file.name })}</span>
        </button>
      </li>
    {/each}
  </ul>
</div>

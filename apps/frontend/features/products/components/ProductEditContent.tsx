"use client";

import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";
import {
  useAction,
  useMutation,
  usePreloadedQuery,
  type Preloaded,
} from "convex/react";

import { techStackCategories } from "@data/tech-stack";

import { getViewerHomeHref } from "@/lib/viewer-home-route";

import { ProductEditHeader } from "./ProductEditHeader";
import { ProductEditFormSection } from "./ProductEditFormSection";
import {
  ProductRepoImportModal,
  type ProductImportRepository,
} from "./ProductRepoImportModal";
import { ProductTechPanelSection } from "./ProductTechPanelSection";
import { ProductTechSelectionModal } from "./ProductTechSelectionModal";
import { getProductHref } from "./product-ui";
import { getProductErrorMessage } from "../product-error";
import { uploadProductImage } from "../upload-product-image";
import {
  productEditFormSchema,
  type ProductEditFormValues,
} from "../product-form-schema";

type ProductEditContentProps = {
  draftKey?: string;
  preloadedProduct: Preloaded<typeof api.products.getForEdit>;
};

const MAX_SOURCE_IMAGE_BYTES = 6 * 1024 * 1024;
const PRODUCT_EDIT_FORM_ID = "product-edit-form";

export function ProductEditContent({
  draftKey,
  preloadedProduct,
}: ProductEditContentProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const editData = usePreloadedQuery(preloadedProduct);
  const listProductRepositories = useAction(api.githubAction.listProductRepositories);
  const importProductRepository = useAction(api.githubAction.importProductRepository);
  const createUploadIntent = useMutation(api.files.createUploadIntent);
  const finalizeUpload = useMutation(api.files.finalizeUpload);
  const saveProduct = useMutation(api.products.saveForm);
  const product = editData?.product ?? null;
  const isCreating = editData !== null && product === null;

  const {
    control,
    formState,
    getValues,
    handleSubmit,
    reset,
    setValue,
  } = useForm<ProductEditFormValues>({
    defaultValues: {
      content: product?.content ?? "",
      githubUrl: product?.githubUrl ?? "",
      isPublic: product?.isPublic ?? true,
      name: product?.name ?? "",
      productUrl: product?.productUrl ?? "",
      projectType: product?.projectType ?? "personal",
      roles:
        product?.roles && product.roles.length > 0
          ? product.roles
          : ["Creator"],
      tagline: product?.tagline ?? "",
      teamSize: product?.teamSize ?? "",
      technologyKeys:
        product?.technologies.map(
          (technology: { technologyKey: string }) => technology.technologyKey,
        ) ?? [],
    },
    resolver: zodResolver(productEditFormSchema),
  });
  const content = useWatch({ control, name: "content" });
  const githubUrl = useWatch({ control, name: "githubUrl" });
  const isPublic = useWatch({ control, name: "isPublic" });
  const name = useWatch({ control, name: "name" });
  const productUrl = useWatch({ control, name: "productUrl" });
  const projectType = useWatch({ control, name: "projectType" });
  const roles = useWatch({ control, name: "roles" });
  const tagline = useWatch({ control, name: "tagline" });
  const teamSize = useWatch({ control, name: "teamSize" });
  const selectedTechKeys = useWatch({ control, name: "technologyKeys" });
  const [logo, setLogo] = useState<string | undefined>(product?.logo);
  const [logoStorageId, setLogoStorageId] = useState(product?.logoStorageId);
  const [logoChanged, setLogoChanged] = useState(false);
  const [repoModalOpen, setRepoModalOpen] = useState(isCreating);
  const [repoImportLoaded, setRepoImportLoaded] = useState(false);
  const [repoImportLoading, setRepoImportLoading] = useState(false);
  const [repoImportError, setRepoImportError] = useState<string | null>(null);
  const [repoImportNotInstalled, setRepoImportNotInstalled] = useState(false);
  const [importingRepository, setImportingRepository] = useState<string | null>(null);
  const [repositories, setRepositories] = useState<ProductImportRepository[]>([]);
  const repoImportRequestStartedRef = useRef(false);
  const localObjectUrlsRef = useRef(new Set<string>());
  const [techModalOpen, setTechModalOpen] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const saving = formState.isSubmitting;
  const validationError =
    formState.errors.name?.message ??
    formState.errors.tagline?.message ??
    formState.errors.content?.message ??
    formState.errors.projectType?.message ??
    formState.errors.teamSize?.message ??
    formState.errors.roles?.message ??
    formState.errors.productUrl?.message ??
    formState.errors.githubUrl?.message ??
    formState.errors.isPublic?.message ??
    formState.errors.technologyKeys?.message ??
    null;

  const selectedTechGroups = useMemo(() => {
    const selectedKeySet = new Set(selectedTechKeys);

    return techStackCategories.flatMap((category) => {
      const technologies = category.technologies
        .filter((technology) => selectedKeySet.has(technology.key))
        .map((technology) => ({
          categoryName: category.name,
          key: technology.key,
          name: technology.name,
        }));

      if (technologies.length === 0) {
        return [];
      }

      return [{ categoryName: category.name, technologies }];
    });
  }, [selectedTechKeys]);

  useEffect(() => {
    if (!repoModalOpen || repoImportLoaded || repoImportRequestStartedRef.current) {
      return;
    }

    repoImportRequestStartedRef.current = true;
    setRepoImportLoading(true);
    setRepoImportError(null);
    setRepoImportNotInstalled(false);

    listProductRepositories({})
      .then((result) => {
        if (result.status === "not_installed") {
          setRepositories([]);
          setRepoImportNotInstalled(true);
        } else {
          setRepositories(result.repositories);
          setRepoImportNotInstalled(false);
        }
        setRepoImportLoaded(true);
      })
      .catch((unknownError: unknown) => {
        setRepoImportError(
          getProductErrorMessage(
            unknownError,
            "Could not load GitHub repositories.",
          ),
        );
      })
      .finally(() => {
        setRepoImportLoading(false);
      });
  }, [listProductRepositories, repoImportLoaded, repoModalOpen]);

  useEffect(() => {
    const localObjectUrls = localObjectUrlsRef.current;
    return () => {
      for (const objectUrl of localObjectUrls) {
        URL.revokeObjectURL(objectUrl);
      }
      localObjectUrls.clear();
    };
  }, []);

  if (editData === null) {
    return (
      <div className="h-svh bg-[#1A1A1A] text-white">
        <main className="grid h-svh place-items-center px-6 text-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
              Quine
            </p>
            <h1 className="mt-3 text-2xl font-semibold">Product not found</h1>
          </div>
        </main>
      </div>
    );
  }

  const viewerUsername = editData.viewer.username;
  const viewerHomeHref = getViewerHomeHref({
    isAuthenticated: isAuthenticated && !authLoading,
    username: viewerUsername,
  });
  const newProductHref =
    draftKey === undefined
      ? "/products/new"
      : `/products/new?draft=${encodeURIComponent(draftKey)}`;

  function handleImportRepository(repositoryFullName: string) {
    if (product?._id === undefined && draftKey === undefined) {
      setRepoImportError("Reload this page to restore the product draft.");
      return;
    }
    setImportingRepository(repositoryFullName);
    setRepoImportError(null);

    importProductRepository({
      repositoryFullName,
      ...(product?._id === undefined
        ? { draftKey }
        : { productId: product._id }),
    })
      .then((result) => {
        const draft = result.draft;
        reset(
          {
            ...getValues(),
            githubUrl: draft.githubUrl,
            name: draft.name,
            productUrl: draft.productUrl ?? "",
            projectType: draft.projectType,
            roles: [],
            technologyKeys: draft.technologyKeys,
          },
          {
            keepErrors: false,
          },
        );
        setRepoModalOpen(false);
      })
      .catch((unknownError: unknown) => {
        setRepoImportError(
          getProductErrorMessage(
            unknownError,
            "Could not import that repository.",
          ),
        );
      })
      .finally(() => setImportingRepository(null));
  }

  async function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) {
      input.value = "";
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Logo must be an image.");
      input.value = "";
      return;
    }
    if (file.size > MAX_SOURCE_IMAGE_BYTES) {
      setError("Logo must be 6MB or smaller.");
      input.value = "";
      return;
    }

    setUploadingImages((count) => count + 1);
    try {
      const storageId = await uploadProductImage(
        file,
        () => createUploadIntent({ purpose: "product_logo" }),
        finalizeUpload,
      );
      const previewUrl = URL.createObjectURL(file);
      localObjectUrlsRef.current.add(previewUrl);
      releaseLocalObjectUrl(logo);
      setLogo(previewUrl);
      setLogoStorageId(storageId);
      setLogoChanged(true);
      setError(null);
    } catch {
      setError("Could not upload that logo.");
    } finally {
      setUploadingImages((count) => count - 1);
      input.value = "";
    }
  }

  function handleLogoRemove() {
    releaseLocalObjectUrl(logo);
    setLogo(undefined);
    setLogoStorageId(undefined);
    setLogoChanged(true);
  }

  function releaseLocalObjectUrl(url: string | undefined) {
    if (url === undefined || !localObjectUrlsRef.current.has(url)) {
      return;
    }
    URL.revokeObjectURL(url);
    localObjectUrlsRef.current.delete(url);
  }

  async function handleValidSubmit(values: ProductEditFormValues) {
    if (product?._id === undefined && draftKey === undefined) {
      setError("Reload this page to restore the product draft.");
      return;
    }
    if (uploadingImages > 0) {
      setError("Please wait for image uploads to finish.");
      return;
    }

    setError(null);
    try {
      const result = await saveProduct({
        content: values.content,
        ...(product?._id === undefined ? { draftKey } : {}),
        ...(values.githubUrl.trim().length === 0
          ? {}
          : { githubUrl: values.githubUrl }),
        isPublic: values.isPublic,
        ...(logoChanged ? { logoStorageId: logoStorageId ?? null } : {}),
        name: values.name,
        ...(product?._id === undefined ? {} : { productId: product._id }),
        ...(values.productUrl.trim().length === 0
          ? {}
          : { productUrl: values.productUrl }),
        projectType: values.projectType,
        roles: values.roles,
        tagline: values.tagline,
        ...(values.teamSize === "" ? {} : { teamSize: values.teamSize }),
        technologyKeys: values.technologyKeys,
      });

      router.push(getProductHref(viewerUsername, result.slug));
    } catch (unknownError: unknown) {
      setError(
        getProductErrorMessage(unknownError, "Could not save product."),
      );
    }
  }

  const handleSubmitForm = handleSubmit(handleValidSubmit);
  const editorSaving = saving || uploadingImages > 0;

  return (
    <div className="h-svh overflow-hidden bg-[#1A1A1A] text-white">
      <ProductEditHeader
        formId={PRODUCT_EDIT_FORM_ID}
        isEditing={product !== null}
        isPublic={isPublic}
        saving={editorSaving}
        onBack={() => router.push(viewerHomeHref)}
        onPublicChange={(value) =>
          setValue("isPublic", value, {
            shouldDirty: true,
            shouldValidate: formState.isSubmitted,
          })
        }
      />

      <main className="relative h-svh overflow-y-auto pt-16">
        <div className="mx-auto w-full max-w-[1280px] px-4 pt-6 pb-12">
          <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-8 max-lg:grid-cols-1">
            <ProductEditFormSection
              content={content}
              error={error ?? validationError}
              formId={PRODUCT_EDIT_FORM_ID}
              githubUrl={githubUrl}
              logo={logo}
              name={name}
              productUrl={productUrl}
              projectType={projectType}
              roles={roles}
              tagline={tagline}
              teamSize={teamSize}
              onContentChange={(value) =>
                setValue("content", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onGithubUrlChange={(value) =>
                setValue("githubUrl", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onLogoChange={handleLogoChange}
              onLogoRemove={handleLogoRemove}
              onNameChange={(value) =>
                setValue("name", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onProductUrlChange={(value) =>
                setValue("productUrl", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onProjectTypeChange={(value) =>
                setValue("projectType", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onRolesChange={(value) =>
                setValue("roles", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onSubmit={handleSubmitForm}
              onTaglineChange={(value) =>
                setValue("tagline", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
              onTeamSizeChange={(value) =>
                setValue("teamSize", value, {
                  shouldDirty: true,
                  shouldValidate: formState.isSubmitted,
                })
              }
            />

            <ProductTechPanelSection
              groups={selectedTechGroups}
              onEdit={() => setTechModalOpen(true)}
            />
          </div>
        </div>
      </main>

      {repoModalOpen ? (
        <ProductRepoImportModal
          connectHref={`/api/signup/github-app/connect?return_to=${encodeURIComponent(newProductHref)}`}
          error={repoImportError}
          importingRepository={importingRepository}
          installHref={`/api/signup/github-app/install?return_to=${encodeURIComponent(newProductHref)}`}
          loading={repoImportLoading}
          notInstalled={repoImportNotInstalled}
          repositories={repositories}
          onClose={() => setRepoModalOpen(false)}
          onImport={handleImportRepository}
        />
      ) : null}

      {techModalOpen ? (
        <ProductTechSelectionModal
          selectedTechKeys={selectedTechKeys}
          onApply={(technologyKeys) =>
            setValue("technologyKeys", technologyKeys, {
              shouldDirty: true,
              shouldValidate: formState.isSubmitted,
            })
          }
          onClose={() => setTechModalOpen(false)}
        />
      ) : null}
    </div>
  );
}

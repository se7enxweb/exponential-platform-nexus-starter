<?php

declare(strict_types=1);

namespace Netgen\Bundle\LayoutsAdminBundle\Controller\App\Block;

use Netgen\Bundle\LayoutsBundle\Controller\AbstractController;
use Netgen\Layouts\API\Service\BlockService;
use Netgen\Layouts\API\Values\Block\Block;
use Netgen\Layouts\Config\Form\EditType;
use Netgen\Layouts\Exception\Persistence\ReadOnlyStorageException;
use Netgen\Layouts\View\ViewInterface;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

final class EditConfigForm extends AbstractController
{
    public function __construct(
        private BlockService $blockService,
    ) {}

    /**
     * Displays and processes block config edit form.
     */
    public function __invoke(Request $request, Block $block, string $locale, ?string $configKey = null): ViewInterface|Response
    {
        $this->denyAccessUnlessGranted(
            'nglayouts:block:edit_config',
            [
                'block_definition' => $block->definition,
                'layout' => $block->layoutId->toString(),
            ],
        );

        $updateStruct = $this->blockService->newBlockUpdateStruct($locale, $block);

        $form = $this->createForm(
            EditType::class,
            $updateStruct,
            [
                'configurable' => $block,
                'config_key' => $configKey,
                'label_prefix' => 'config.block',
                'action' => $this->generateUrl(
                    'nglayouts_app_block_form_edit_config',
                    [
                        'blockId' => $block->id->toString(),
                        'locale' => $locale,
                        'configKey' => $configKey,
                    ],
                ),
            ],
        );

        $form->handleRequest($request);

        if (!$form->isSubmitted()) {
            return $this->buildView($form, ViewInterface::CONTEXT_APP);
        }

        if ($form->isValid()) {
            try {
                $this->blockService->updateBlock($block, $form->getData());

                return new Response(null, Response::HTTP_NO_CONTENT);
            } catch (ReadOnlyStorageException $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->buildView(
            $form,
            ViewInterface::CONTEXT_APP,
            [],
            new Response(null, Response::HTTP_UNPROCESSABLE_ENTITY),
        );
    }
}

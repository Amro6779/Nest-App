import { IBrand } from "src/DB";

export class BrandResponse {
    brand: IBrand;
}

export class GetAllResponse {
    result: {
        doc_count?: number,
        pages?: number,
        currentPage?: number | undefined,
        limit?: number,
        result: IBrand[],
    }
}